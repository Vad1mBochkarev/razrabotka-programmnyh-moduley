const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const { pipeline } = require('stream/promises');
const { resolveSafePath, listFilesInDir } = require('./pathGuard');

const CHUNK_SIZE = 1024 * 1024; // 1 МБ за один Range-запрос

const MIME_TYPES = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.mov': 'video/quicktime',
};

function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

async function listMediaFiles(mediaDir) {
  const files = await listFilesInDir(mediaDir);
  return files.map((file) => ({
    ...file,
    mimeType: getMimeType(file.name),
  }));
}

async function streamMediaFile(req, res, mediaDir, filename) {
  const safePath = resolveSafePath(mediaDir, filename);
  if (!safePath) {
    return res.status(400).json({ error: 'Некорректное имя файла' });
  }

  let stat;
  try {
    stat = await fsp.stat(safePath);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({ error: 'Медиафайл не найден' });
    }
    throw err;
  }

  if (!stat.isFile()) {
    return res.status(404).json({ error: 'Указанный путь не является файлом' });
  }

  const fileSize = stat.size;
  const mimeType = getMimeType(filename);
  const rangeHeader = req.headers.range;

  let readStream;

  if (rangeHeader) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader);
    if (!match || fileSize === 0) {
      return res.status(416).set('Content-Range', `bytes */${fileSize}`).end();
    }

    const start = Number(match[1]);
    const requestedEnd = match[2] ? Number(match[2]) : start + CHUNK_SIZE - 1;
    const end = Math.min(requestedEnd, fileSize - 1);

    if (start >= fileSize || start > end) {
      return res.status(416).set('Content-Range', `bytes */${fileSize}`).end();
    }

    const contentLength = end - start + 1;

    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': contentLength,
      'Content-Type': mimeType,
    });

    readStream = fs.createReadStream(safePath, { start, end });
  } else {
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Accept-Ranges': 'bytes',
      'Content-Type': mimeType,
    });

    readStream = fs.createReadStream(safePath);
  }

  try {
    await pipeline(readStream, res);
  } catch (err) {
    // Прерывание потока клиентом (перемотка или закрытие вкладки) — штатная ситуация
    if (
      err.code === 'ERR_STREAM_PREMATURE_CLOSE' ||
      err.code === 'ECONNRESET' ||
      err.code === 'EPIPE'
    ) {
      return;
    }
    console.error('Ошибка стриминга медиафайла:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Ошибка чтения медиафайла' });
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}

module.exports = {
  getMimeType,
  listMediaFiles,
  streamMediaFile,
};
