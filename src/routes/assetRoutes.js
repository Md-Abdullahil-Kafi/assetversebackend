const express = require('express');
const { getAssets, addAsset, updateAsset, deleteAsset, getAvailableAssets, returnAssetRequest, getReturnRequests, approveReturn, rejectReturn } = require('../controllers/assetController');
const { createRequest, getRequests, approveRequest, rejectRequest } = require('../controllers/requestController');
const { verifyToken, verifyHR } = require('../middlewares/authMiddleware');

const router = express.Router();

// Asset routes (HR only)
router.get('/', verifyToken, verifyHR, getAssets);
router.post('/', verifyToken, verifyHR, addAsset);
router.put('/:id', verifyToken, verifyHR, updateAsset);
router.delete('/:id', verifyToken, verifyHR, deleteAsset);
router.get('/return-requests', verifyToken, verifyHR, getReturnRequests);
router.post('/approve-return', verifyToken, verifyHR, approveReturn);
router.post('/reject-return', verifyToken, verifyHR, rejectReturn);


// Request routes
router.post('/requests', verifyToken, createRequest); // employee
router.get('/requests', verifyToken, verifyHR, getRequests); // hr
router.post('/requests/:id/approve', verifyToken, verifyHR, approveRequest);
router.post('/requests/:id/reject', verifyToken, verifyHR, rejectRequest);
router.get('/available-assets', verifyToken, getAvailableAssets);
router.post('/return', verifyToken, returnAssetRequest);

module.exports = router;