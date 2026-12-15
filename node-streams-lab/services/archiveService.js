const fsp = require('fs/promises');
const archiver = require('archiver');
const { resolveSafePath } = require('./pathGuard');

/**
 * Приводит query-параметр files к массиву строк.
 * Express передаёт строку, если выбран 1 файл, и массив, если выбрано несколько.
 */
function normalizeFileList(rawFiles) {
  if (!rawFiles) {
    return [];
  }
  const list = Array.isArray(rawFiles) ? rawFiles : [rawFiles];
  return list.filter((item) => typeof item === 'string' && item.trim().length > 0);
}

/**
 * Собирает ZIP-архив на лету из выбранных файлов и отправляет его прямо в HTTP-ответ.
 */
async function streamZipArchive(req, res, filesDir) {
  const requestedNames = normalizeFileList(req.query.files);

  if (requestedNames.length === 0) {
    return res.status(400).json({ error: 'Не выбран ни один файл для архивации' });
  }

  // Убираем дубликаты, сохраняя порядок
  const uniqueNames = [...new Set(requestedNames)];

  // Валидируем ВСЕ файлы строго ДО отправки заголовков и запуска потока архива
  const resolvedFiles = [];
  for (const name of uniqueNames) {
    const safePath = resolveSafePath(filesDir, name);
    if (!safePath) {
      return res.status(400).json({ error: `Некорректное имя файла: ${name}` });
    }

    let stat;
    try {
      stat = await fsp.stat(safePath);
    } catch (err) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ error: `Файл не найден: ${name}` });
      }
      throw err;
    }

    if (!stat.isFile()) {
      return res.status(404).json({ error: `Указанный объект не является файлом: ${name}` });
    }

    resolvedFiles.push({
      name,
      fullPath: safePath,
      size: stat.size,
    });
  }

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', 'attachment; filename="bundle.zip"');

  const archive =
    typeof archiver === 'function'
      ? archiver('zip', { zlib: { level: 9 } })
      : new archiver.ZipArchive({ zlib: { level: 9 } });

  let isAborted = false;

  res.on('close', () => {
    if (!res.writableEnded) {
      isAborted = true;
      archive.abort();
    }
  });

  archive.on('warning', (err) => {
    if (err.code !== 'ENOENT') {
      console.warn('Предупреждение archiver:', err);
    }
  });

  archive.on('error', (err) => {
    if (isAborted) {
      return;
    }
    console.error('Ошибка архивации:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Ошибка сборки архива' });
    } else if (!res.writableEnded) {
      res.end();
    }
  });

  archive.pipe(res);

  for (const file of resolvedFiles) {
    archive.file(file.fullPath, { name: file.name });
  }

  const manifestLines = [
    `Дата сборки: ${new Date().toISOString()}`,
    `Количество файлов: ${resolvedFiles.length}`,
    '',
    'Упакованные файлы:',
    ...resolvedFiles.map((f, idx) => `${idx + 1}. ${f.name} (${f.size} байт)`),
    '',
  ];
  archive.append(manifestLines.join('\n'), { name: 'manifest.txt' });

  await archive.finalize();
}

module.exports = {
  streamZipArchive,
};
