const express = require('express');
const { upgradePackage } = require('../controllers/subscriptionController');
const { verifyToken, verifyHR } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/upgrade', verifyToken, verifyHR, upgradePackage);