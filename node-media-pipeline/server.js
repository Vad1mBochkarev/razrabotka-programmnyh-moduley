const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const express = require('express');
const multer = require('multer');

const { detectImageFormat } = require('./utils/magicBytes');
const { processImage } = require('./services/mediaService');

const app = express();
const PORT = process.env.PORT || 3000;

const PUBLIC_DIR = path.join(__dirname, 'public');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const MANIFEST_PATH = path.join(UPLOADS_DIR, 'manifest.json');

// Гарантированное создание директории uploads/ при старте сервера
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Раздача статики
app.use(express.static(PUBLIC_DIR));
app.use('/uploads', express.static(UPLOADS_DIR));

// Безопасная настройка multer: только в памяти и с жёсткими лимитами
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // максимум 5 МБ
    files: 1
  }
});

async function readManifest() {
  try {
    const raw = await fsp.readFile(MANIFEST_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writeManifest(items) {
  await fsp.writeFile(MANIFEST_PATH, JSON.stringify(items, null, 2), 'utf8');
}

async function safeUnlink(filePath) {
  try {
    await fsp.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
  }
}

// POST /api/images — загрузка, проверка magic bytes и обработка через sharp
app.post('/api/images', upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не передан (ожидается поле image)' });
    }

    const format = detectImageFormat(req.file.buffer);
    if (!format) {
      return res.status(400).json({
        error: 'Файл не является допустимым изображением. Разрешены только JPEG, PNG и WebP.'
      });
    }

    const result = await processImage(req.file.buffer, {
      watermarkText: req.body.watermark,
      quality: req.body.quality,
      format,
      uploadsDir: UPLOADS_DIR
    });

    const manifest = await readManifest();
    manifest.unshift(result);
    await writeManifest(manifest);

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
});

// GET /api/images — список обработанных изображений (новые сверху)
app.get('/api/images', async (req, res, next) => {
  try {
    const manifest = await readManifest();
    const sorted = [...manifest].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    return res.json(sorted);
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/images/:id — удаление файлов и записи из реестра
app.delete('/api/images/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const manifest = await readManifest();
    const index = manifest.findIndex((item) => item.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Изображение с указанным ID не найдено' });
    }

    await Promise.all([
      safeUnlink(path.join(UPLOADS_DIR, `${id}-thumb.webp`)),
      safeUnlink(path.join(UPLOADS_DIR, `${id}-full.webp`))
    ]);

    manifest.splice(index, 1);
    await writeManifest(manifest);

    return res.json({ deleted: true, id });
  } catch (err) {
    return next(err);
  }
});

// Middleware обработки ошибок (обязательно 4 аргумента!)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Файл превышает лимит 5 МБ' });
    }
    return res.status(400).json({ error: 'Ошибка загрузки: ' + err.code });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  console.error(err);
  return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
  });
}

module.exports = app;
