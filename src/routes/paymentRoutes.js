// src/routes/paymentRoutes.js

const express = require('express');
const { getPackages, createCheckoutSession, stripeWebhook, getPaymentHistory } = require('../controllers/paymentController');
const { verifyToken, verifyHR } = require('../middlewares/authMiddleware');

const router = express.Router();

// এটা public – Home Page-এ packages দেখাতে হবে
router.get('/packages', getPackages);

// এগুলো HR only
router.post('/create-checkout-session', verifyToken, verifyHR, createCheckoutSession);
router.get('/history', verifyToken, verifyHR, getPaymentHistory);
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

module.exports = router;