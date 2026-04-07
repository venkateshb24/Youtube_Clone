const express = require('express');
const { param } = require('express-validator');
const { protect } = require('../middlewares/auth');
const { validate } = require('../middlewares/validate');
const subscriptionController = require('../controllers/subscriptionController');

const router = express.Router();

router.post('/:channelId/subscribe', protect, [param('channelId').isMongoId()], validate, subscriptionController.subscribe);
router.delete('/:channelId/subscribe', protect, [param('channelId').isMongoId()], validate, subscriptionController.unsubscribe);

module.exports = router;
