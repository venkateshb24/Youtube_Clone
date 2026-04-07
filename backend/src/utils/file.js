const fs = require('fs');
const path = require('path');

function ensureDirSync(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function buildStorageUrl(absolutePath) {
  if (!absolutePath) {
    return null;
  }

  const root = path.resolve(__dirname, '..', '..');
  const relativePath = path.relative(root, absolutePath).replace(/\\/g, '/');
  return `/${relativePath}`;
}

module.exports = { ensureDirSync, buildStorageUrl };
