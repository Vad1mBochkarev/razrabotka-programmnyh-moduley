const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const sharp = require('sharp');

/**
 * Экранирование спецсимволов XML для безопасной вставки текста в SVG.
 * @param {string} str
 * @returns {string}
 */
function escapeXml(str) {
  return String(str).replace(/[&<>'"]/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&apos;',
    '"': '&quot;'
  }[ch]));
}

/**
 * Создание SVG-водяного знака с учётом фактических размеров целевого изображения.
 * @param {string} text
 * @param {number} imageWidth
 * @param {number} imageHeight
 * @returns {Buffer | null}
 */
function createWatermarkSvg(text, imageWidth, imageHeight) {
  const safeText = escapeXml(text);
  const svgWidth = Math.min(imageWidth, 400);
  const svgHeight = Math.min(imageHeight, 48);

  if (svgWidth < 20 || svgHeight < 16) {
    return null;
  }

  const fontSize = Math.max(10, Math.min(18, Math.floor(svgHeight * 0.4)));
  const svg = `
    <svg width="${svgWidth}" height="${svgHeight}" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="${svgWidth}" height="${svgHeight}" rx="6" fill="rgba(0,0,0,0.45)" />
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle"
            font-family="Arial, sans-serif" font-size="${fontSize}" fill="rgba(255,255,255,0.9)">
        ${safeText}
      </text>
    </svg>
  `;
  return Buffer.from(svg);
}

/**
 * Нормализация качества WebP в диапазоне [30, 95], по умолчанию 80.
 * @param {number|string|undefined} quality
 * @returns {number}
 */
function normalizeQuality(quality) {
  if (quality === undefined || quality === null || quality === '') {
    return 80;
  }
  const parsed = Number(quality);
  if (!Number.isFinite(parsed)) {
    return 80;
  }
  return Math.min(95, Math.max(30, Math.round(parsed)));
}

/**
 * Обработка загруженного изображения:
 * - автоповорот по EXIF и удаление метаданных
 * - генерация миниатюры 300x300 (WebP)
 * - генерация основной версии до 1200px по ширине (WebP) с опциональным SVG-водяным знаком
 *
 * @param {Buffer} buffer
 * @param {object} options
 * @param {string} [options.watermarkText]
 * @param {number|string} [options.quality]
 * @param {string} options.format
 * @param {string} options.uploadsDir
 */
async function processImage(buffer, options = {}) {
  const {
    watermarkText = '',
    quality,
    format = 'unknown',
    uploadsDir
  } = options;

  if (!uploadsDir) {
    throw new Error('uploadsDir is required');
  }

  const id = crypto.randomUUID();
  const validQuality = normalizeQuality(quality);
  const trimmedWatermark = typeof watermarkText === 'string'
    ? watermarkText.trim().slice(0, 30)
    : '';

  // Проверяем, что буфер действительно декодируется как изображение
  try {
    const meta = await sharp(buffer).rotate().metadata();
    if (!meta.width || !meta.height) {
      const err = new Error('Не удалось определить размеры изображения');
      err.statusCode = 400;
      throw err;
    }
  } catch (err) {
    if (!err.statusCode) {
      const badImageError = new Error('Повреждённый или неподдерживаемый файл изображения');
      badImageError.statusCode = 400;
      throw badImageError;
    }
    throw err;
  }

  const thumbFilename = `${id}-thumb.webp`;
  const fullFilename = `${id}-full.webp`;
  const thumbPath = path.join(uploadsDir, thumbFilename);
  const fullPath = path.join(uploadsDir, fullFilename);

  // Версия 1: квадратная миниатюра 300x300 (fit: 'cover', WebP quality 75)
  await sharp(buffer)
    .rotate()
    .resize(300, 300, { fit: 'cover' })
    .webp({ quality: 75 })
    .toFile(thumbPath);

  // Версия 2: основная версия до 1200px по ширине без увеличения маленьких картинок
  const { data: resizedBuffer, info: resizedInfo } = await sharp(buffer)
    .rotate()
    .resize({ width: 1200, withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });

  let fullPipeline = sharp(resizedBuffer);

  if (trimmedWatermark.length > 0) {
    const svgBuf = createWatermarkSvg(
      trimmedWatermark,
      resizedInfo.width,
      resizedInfo.height
    );
    if (svgBuf) {
      fullPipeline = fullPipeline.composite([
        { input: svgBuf, gravity: 'southeast' }
      ]);
    }
  }

  await fullPipeline
    .webp({ quality: validQuality })
    .toFile(fullPath);

  const fullStat = await fs.stat(fullPath);
  const originalSize = buffer.length;
  const finalSize = fullStat.size;
  const compressionPercent = originalSize > 0
    ? Number((((originalSize - finalSize) / originalSize) * 100).toFixed(1))
    : 0;

  return {
    id,
    format,
    originalSize,
    finalSize,
    compressionPercent,
    width: resizedInfo.width,
    height: resizedInfo.height,
    quality: validQuality,
    watermark: trimmedWatermark || null,
    thumbUrl: `/uploads/${thumbFilename}`,
    fullUrl: `/uploads/${fullFilename}`,
    createdAt: new Date().toISOString()
  };
}

module.exports = {
  processImage,
  createWatermarkSvg,
  escapeXml
};
