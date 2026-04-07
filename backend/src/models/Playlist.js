const mongoose = require('mongoose');
const { PLAYLIST_VISIBILITY } = require('../config/constants');

const playlistSchema = new mongoose.Schema(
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
    visibility: {
      type: String,
      enum: PLAYLIST_VISIBILITY,
      default: 'public',
    },
    videos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Video',
      },
    ],
    systemType: {
      type: String,
      enum: ['watch_later', 'liked_videos', null],
      default: null,
    },
  },
  { timestamps: true }
);

playlistSchema.index({ owner: 1, systemType: 1 }, { unique: true, partialFilterExpression: { systemType: { $type: 'string' } } });

module.exports = mongoose.model('Playlist', playlistSchema);
