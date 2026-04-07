const mongoose = require('mongoose');
const { VIDEO_CATEGORIES, VIDEO_STATUSES, VIDEO_VISIBILITY } = require('../config/constants');

const videoVariantSchema = new mongoose.Schema(
  {
    quality: String,
    path: String,
    size: Number,
  },
  { _id: false }
);

const videoSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      enum: VIDEO_CATEGORIES,
      default: 'entertainment',
    },
    visibility: {
      type: String,
      enum: VIDEO_VISIBILITY,
      default: 'public',
    },
    sourcePath: {
      type: String,
      required: true,
    },
    thumbnailPath: {
      type: String,
      default: null,
    },
    variants: {
      type: [videoVariantSchema],
      default: [],
    },
    duration: {
      type: Number,
      default: 0,
    },
    views: {
      type: Number,
      default: 0,
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    dislikesCount: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
    processingStatus: {
      type: String,
      enum: VIDEO_STATUSES,
      default: 'processing',
    },
  },
  { timestamps: true }
);

videoSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Video', videoSchema);
