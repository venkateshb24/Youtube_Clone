const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { storageRoot } = require('./env');
const { ensureDirSync } = require('../utils/file');

function createDiskStorage(folderName) {
  const targetDir = path.join(storageRoot, folderName);
  ensureDirSync(targetDir);

  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, targetDir);
    },
    filename: (req, file, cb) => {
      const extension = path.extname(file.originalname);
      cb(null, `${crypto.randomUUID()}${extension}`);
    },
  });
}

function createMixedStorage() {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const folderName = file.fieldname === 'thumbnail' ? 'thumbnails' : 'videos';
      const targetDir = path.join(storageRoot, folderName);
      ensureDirSync(targetDir);
      cb(null, targetDir);
    },
    filename: (req, file, cb) => {
      const extension = path.extname(file.originalname);
      cb(null, `${crypto.randomUUID()}${extension}`);
    },
  });
}

const videoUpload = multer({
  storage: createDiskStorage('videos'),
  limits: { fileSize: 200 * 1024 * 1024 },
});

const imageUpload = multer({
  storage: createDiskStorage('avatars'),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const contentUpload = multer({
  storage: createMixedStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
});

module.exports = { videoUpload, imageUpload, contentUpload, createDiskStorage };
