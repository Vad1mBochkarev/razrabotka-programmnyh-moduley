const path = require('path');
const express = require('express');
const { listFilesInDir } = require('./services/pathGuard');
const { listMediaFiles, streamMediaFile } = require('./services/mediaService');
const { streamZipArchive } = require('./services/archiveService');

const app = express();
const PORT = process.env.PORT || 3000;

const MEDIA_DIR = path.join(__dirname, 'media');
const FILES_DIR = path.join(__dirname, 'files');
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(express.static(PUBLIC_DIR));

// Список доступных медиафайлов из папки media/
app.get('/api/media', async (req, res, next) => {
  try {
    const media = await listMediaFiles(MEDIA_DIR);
    res.json(media);
  } catch (err) {
    next(err);
  }
});

// Стриминг медиафайла с поддержкой HTTP Range (206 Partial Content / 416 / 200)
app.get('/api/stream/:filename', async (req, res, next) => {
  try {
    await streamMediaFile(req, res, MEDIA_DIR, req.params.filename);
  } catch (err) {
    next(err);
  }
});

// Список файлов для архивации из папки files/
app.get('/api/files', async (req, res, next) => {
  try {
    const files = await listFilesInDir(FILES_DIR);
    res.json(files);
  } catch (err) {
    next(err);
  }
});

// Потоковая генерация ZIP-архива на лету
app.get('/api/archive', async (req, res, next) => {
  try {
    await streamZipArchive(req, res, FILES_DIR);
  } catch (err) {
    next(err);
  }
});

// Общий обработчик ошибок
app.use((err, req, res, next) => {
  console.error('Необработанная ошибка сервера:', err);
  if (!res.headersSent) {
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
  });
}

module.exports = app;
