const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { sliitVerify } = require('../middleware/sliitVerify');
const { themeGenMiddleware } = require('../middleware/themeGen');

router.post('/register', sliitVerify, themeGenMiddleware, registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);

module.exports = router;
