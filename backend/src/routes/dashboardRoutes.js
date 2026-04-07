const express = require('express');
const { protect } = require('../middlewares/auth');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

router.get('/overview', protect, dashboardController.getOverview);

module.exports = router;
