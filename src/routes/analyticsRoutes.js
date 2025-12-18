const express = require('express');
const { getHRAnalytics } = require('../controllers/analyticsController');
const { verifyToken, verifyHR } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/hr-dashboard', verifyToken, verifyHR, getHRAnalytics);

module.exports = router;