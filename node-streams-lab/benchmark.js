const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const zlib = require('zlib');
const { once } = require('events');
const { pipeline } = require('stream/promises');
const { performance } = require('perf_hooks');
const { execFileSync } = require('child_process');

const TMP_DIR = path.join(__dirname, 'tmp');
const LOG_PATH = path.join(TMP_DIR, 'big.log');
const BUFFER_GZ_PATH = path.join(TMP_DIR, 'big-buffer.gz');
const STREAM_GZ_PATH = path.join(TMP_DIR, 'big-stream.gz');

const TARGET_SIZE_BYTES = 80 * 1024 * 1024; // 80 МБ (>= 50 МБ)

const getMemoryMb = () => Number((process.memoryUsage().rss / 1024 / 1024).toFixed(2));

async function generateBigLog(filePath, targetBytes) {
  await fsp.mkdir(path.dirname(filePath), { recursive: true });

  const stream = fs.createWriteStream(filePath, { encoding: 'utf8' });
  let writtenBytes = 0;
  let lineIndex = 0;

  try {
    while (writtenBytes < targetBytes) {
      const line = `[2026-12-15T12:00:00.000Z] INFO  request_id=${lineIndex} user=student_${lineIndex % 1000} status=200 latency_ms=${lineIndex % 250} message="Streaming benchmark log entry payload for Node.js Streams lab"\n`;
      const chunkBytes = Buffer.byteLength(line, 'utf8');
      const canContinue = stream.write(line);
      writtenBytes += chunkBytes;
      lineIndex += 1;

      if (!canContinue) {
        await once(stream, 'drain');
      }
    }

    stream.end();
    await once(stream, 'finish');
  } catch (err) {
    stream.destroy();
    throw err;
  }

  return writtenBytes;
}

async function compressWithBuffer(srcPath, destPath) {
  const data = await fsp.readFile(srcPath);
  const compressed = zlib.gzipSync(data);
  await fsp.writeFile(destPath, compressed);
}

async function compressWithStream(srcPath, destPath) {
  await pipeline(
    fs.createReadStream(srcPath),
    zlib.createGzip(),
    fs.createWriteStream(destPath)
  );
}

async function runMeasuredMode(label, fn) {
  const rssBefore = getMemoryMb();
  let rssPeak = rssBefore;

  const sampler = setInterval(() => {
    const current = getMemoryMb();
    if (current > rssPeak) {
      rssPeak = current;
    }
  }, 10);

  const startTime = performance.now();
  try {
    await fn();
  } finally {
    clearInterval(sampler);
  }
  const durationMs = performance.now() - startTime;
  const rssAfter = getMemoryMb();
  if (rssAfter > rssPeak) {
    rssPeak = rssAfter;
  }

  console.log(`\n=== ${label} ===`);
  console.log(`Время выполнения: ${durationMs.toFixed(2)} мс`);
  console.log(`RAM (RSS) до:     ${rssBefore.toFixed(2)} МБ`);
  console.log(`RAM (RSS) пик:    ${rssPeak.toFixed(2)} МБ`);
  console.log(`RAM (RSS) после:  ${rssAfter.toFixed(2)} МБ`);
  console.log(`Прирост пика RSS: +${(rssPeak - rssBefore).toFixed(2)} МБ`);
}

async function main() {
  const modeArg = process.argv[2];

  if (modeArg === '--mode=buffer') {
    await runMeasuredMode(
      'Шаг 2. Буферизация (fs.promises.readFile + zlib.gzipSync + fs.promises.writeFile)',
      () => compressWithBuffer(LOG_PATH, BUFFER_GZ_PATH)
    );
    return;
  }

  if (modeArg === '--mode=stream') {
    await runMeasuredMode(
      'Шаг 3. Потоки (pipeline: createReadStream -> createGzip -> createWriteStream)',
      () => compressWithStream(LOG_PATH, STREAM_GZ_PATH)
    );
    return;
  }

  console.log('Шаг 1. Генерация тестового файла tmp/big.log (>= 50 МБ)...');
  const genStart = performance.now();
  const generatedBytes = await generateBigLog(LOG_PATH, TARGET_SIZE_BYTES);
  const genDuration = performance.now() - genStart;
  console.log(
    `Готово: ${(generatedBytes / 1024 / 1024).toFixed(2)} МБ за ${genDuration.toFixed(2)} мс`
  );

  // Запускаем замеры в отдельных процессах, чтобы RSS одного шага не влиял на другой
  execFileSync(process.execPath, [__filename, '--mode=buffer'], { stdio: 'inherit' });
  execFileSync(process.execPath, [__filename, '--mode=stream'], { stdio: 'inherit' });

  const [bufStat, streamStat] = await Promise.all([
    fsp.stat(BUFFER_GZ_PATH),
    fsp.stat(STREAM_GZ_PATH),
  ]);

  console.log('\n=== Проверка результатов ===');
  console.log(`tmp/big-buffer.gz: ${bufStat.size} байт`);
  console.log(`tmp/big-stream.gz: ${streamStat.size} байт`);
  console.log(`Размеры совпадают: ${bufStat.size === streamStat.size ? 'ДА' : 'НЕТ'}`);
}

main().catch((err) => {
  console.error('Ошибка выполнения бенчмарка:', err);
  process.exitCode = 1;
});
