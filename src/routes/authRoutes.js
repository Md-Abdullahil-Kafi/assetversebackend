// src/routes/authRoutes.js

const express = require('express');
const { login, registerEmployee, registerHR, getMe, logout } = require('../controllers/authController');

const router = express.Router();

router.post('/login', login);
router.post('/register-employee', registerEmployee);
router.post('/register-hr', registerHR);
router.get('/me', getMe);
router.post('/logout', logout);

module.exports = router;