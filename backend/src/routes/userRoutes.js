const express = require('express');
const { body, param } = require('express-validator');
const { protect, optionalAuth } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const { imageUpload } = require('../config/multer');
const userController = require('../controllers/userController');
const historyController = require('../controllers/historyController');

const router = express.Router();

router.get('/me', protect, userController.getCurrentUser);
router.patch(
  '/me',
  protect,
  [
    body('name').optional().trim().notEmpty(),
    body('channelName').optional().trim().notEmpty(),
    body('channelDescription').optional().trim(),
  ],
  validate,
  userController.updateCurrentUser
);
router.patch('/me/avatar', protect, imageUpload.single('avatar'), userController.updateAvatar);
router.get('/me/library', protect, require('../controllers/playlistController').getLibrary);
router.get('/me/history', protect, historyController.getHistory);
router.delete('/me/history/:videoId', protect, [param('videoId').isMongoId()], validate, historyController.deleteHistoryItem);

router.get('/channels/:channelId', optionalAuth, userController.getChannel);
router.get('/channels/:channelId/videos', optionalAuth, userController.getChannelVideos);

module.exports = router;
