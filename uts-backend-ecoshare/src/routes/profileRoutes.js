const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../controllers/profileController');
const { verifyToken } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.get('/', verifyToken, getProfile);
router.put('/', verifyToken, upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'qris', maxCount: 1 }]), updateProfile);

module.exports = router;
