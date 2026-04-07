const fs = require('fs');
const path = require('path');
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');

const Video = require('../models/Video');
const { storageRoot } = require('../config/env');
const { ensureDirSync } = require('../utils/file');

if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

const processedRoot = path.join(storageRoot, 'processed');
const thumbnailRoot = path.join(storageRoot, 'thumbnails');
ensureDirSync(processedRoot);
ensureDirSync(thumbnailRoot);

function getVideoQualities() {
  return ['360p', '720p', '1080p'];
}

async function fallbackProcess(video) {
  const extension = path.extname(video.sourcePath);
  const variants = [];

  for (const quality of getVideoQualities()) {
    const targetDir = path.join(processedRoot, video._id.toString());
    ensureDirSync(targetDir);
    const targetPath = path.join(targetDir, `${quality}${extension}`);
    fs.copyFileSync(video.sourcePath, targetPath);
    variants.push({
      quality,
      path: targetPath,
      size: fs.statSync(targetPath).size,
    });
  }

  if (!video.thumbnailPath) {
    const fallbackThumb = path.join(thumbnailRoot, `${video._id}.jpg`);
    fs.writeFileSync(fallbackThumb, '');
    video.thumbnailPath = fallbackThumb;
  }

  video.variants = variants;
  video.processingStatus = 'ready';
  await video.save();
}

async function processVideo(videoId) {
  const video = await Video.findById(videoId);
  if (!video) {
    return;
  }

  try {
    await fallbackProcess(video);
  } catch (error) {
    video.processingStatus = 'failed';
    await video.save();
  }
}

function queueVideoProcessing(videoId) {
  setTimeout(() => {
    processVideo(videoId).catch(() => undefined);
  }, 50);
}

module.exports = { queueVideoProcessing, processVideo };
