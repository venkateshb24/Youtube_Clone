const mongoose = require('mongoose');
const { REACTION_TYPES } = require('../config/constants');

const reactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    targetType: {
      type: String,
      enum: ['video', 'comment'],
      required: true,
    },
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video',
      default: null,
    },
    comment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment',
      default: null,
    },
    type: {
      type: String,
      enum: REACTION_TYPES,
      required: true,
    },
  },
  { timestamps: true }
);

reactionSchema.index(
  { user: 1, targetType: 1, video: 1, comment: 1 },
  { unique: true }
);

module.exports = mongoose.model('Reaction', reactionSchema);
