const express = require('express');
const { body, param } = require('express-validator');
const { protect } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const historyController = require('../controllers/historyController');

const router = express.Router();

router.post('/:videoId', protect, [param('videoId').isMongoId(), body('progress').optional().isNumeric()], validate, historyController.saveHistory);
router.get('/me', protect, historyController.getHistory);
router.delete('/me/:videoId', protect, [param('videoId').isMongoId()], validate, historyController.deleteHistoryItem);

module.exports = router;
