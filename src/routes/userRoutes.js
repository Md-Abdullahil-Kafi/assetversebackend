const express = require('express');
const { updateProfile, getAffiliations } = require('../controllers/userController');
const { verifyToken } = require('../middlewares/authMiddleware');

const router = express.Router();

router.put('/profile', verifyToken, updateProfile);
router.get('/affiliations', verifyToken, getAffiliations);

module.exports = router;