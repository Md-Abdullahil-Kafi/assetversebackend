// src/routes/employeeRoutes.js

const express = require('express');
const { getMyEmployees, getAvailableAssets, getMyAssets, removeEmployee, getMyTeam, getEmployeeList } = require('../controllers/employeeController');
const { verifyToken, verifyHR } = require('../middlewares/authMiddleware');

const router = express.Router();

// HR - My Employee List
router.get('/', verifyToken, verifyHR, getMyEmployees); // /api/employee
router.get('/list', verifyToken, verifyHR, getEmployeeList);

// Employee - Available Assets for request
router.get('/my-assets', verifyToken, getMyAssets);
router.get('/my-team', verifyToken, getMyTeam);
router.get('/available-assets', verifyToken, getAvailableAssets); 
router.delete('/remove/:employeeEmail', verifyToken, verifyHR, removeEmployee);

module.exports = router;