const express = require('express');
const { body, param } = require('express-validator');
const { protect, optionalAuth } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const playlistController = require('../controllers/playlistController');
const { createPlaylistValidator, updatePlaylistValidator } = require('../validators/playlistValidators');

const router = express.Router();

router.post('/', protect, createPlaylistValidator, validate, playlistController.createPlaylist);
router.get('/:playlistId', optionalAuth, [param('playlistId').isMongoId()], validate, playlistController.getPlaylist);
router.patch('/:playlistId', protect, updatePlaylistValidator, validate, playlistController.updatePlaylist);
router.delete('/:playlistId', protect, [param('playlistId').isMongoId()], validate, playlistController.deletePlaylist);
router.post(
  '/:playlistId/videos',
  protect,
  [param('playlistId').isMongoId(), body('videoId').isMongoId()],
  validate,
  playlistController.addVideoToPlaylist
);
router.delete(
  '/:playlistId/videos/:videoId',
  protect,
  [param('playlistId').isMongoId(), param('videoId').isMongoId()],
  validate,
  playlistController.removeVideoFromPlaylist
);

module.exports = router;
