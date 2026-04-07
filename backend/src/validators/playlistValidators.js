const { body, param } = require('express-validator');

const createPlaylistValidator = [
  body('title').trim().notEmpty(),
  body('visibility').optional().isIn(['public', 'private']),
];

const updatePlaylistValidator = [
  param('playlistId').isMongoId(),
  body('title').optional().trim().notEmpty(),
  body('visibility').optional().isIn(['public', 'private']),
];

module.exports = { createPlaylistValidator, updatePlaylistValidator };
