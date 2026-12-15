const fsp = require('fs/promises');
const path = require('path');

/**
 * Безопасно разрешает имя файла внутри разрешённой базовой директории.
 * Защищает от Path Traversal (например, ../../etc/passwd, подпапки, null-байты).
 *
 * @param {string} baseDir Абсолютный путь к разрешённой папке
 * @param {string} filename Имя файла от клиента
 * @returns {string | null} Абсолютный безопасный путь или null при попытке обхода
 */
function resolveSafePath(baseDir, filename) {
  if (typeof filename !== 'string' || filename.length === 0) {
    return null;
  }

  if (filename.includes('\0') || filename === '.' || filename === '..') {
    return null;
  }

  // Запрещаем любые разделители путей (/, \) и выход за пределы имени файла
  if (filename !== path.basename(filename) || filename.includes('/') || filename.includes('\\')) {
    return null;
  }

  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, filename);

  // Дополнительная проверка, что итоговый путь строго внутри baseDir
  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return null;
  }

  return resolvedTarget;
}

/**
 * Возвращает список обычных файлов (без подпапок и скрытых файлов) в директории.
 *
 * @param {string} dirPath Путь к директории
 * @returns {Promise<Array<{ name: string, size: number }>>}
 */
async function listFilesInDir(dirPath) {
  let entries;
  try {
    entries = await fsp.readdir(dirPath, { withFileTypes: true });
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }

  const files = [];
  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith('.')) {
      continue;
    }

    const fullPath = path.join(dirPath, entry.name);
    const stat = await fsp.stat(fullPath);
    files.push({
      name: entry.name,
      size: stat.size,
    });
  }

  files.sort((a, b) => a.name.localeCompare(b.name));
  return files;
}

module.exports = {
  resolveSafePath,
  listFilesInDir,
};
