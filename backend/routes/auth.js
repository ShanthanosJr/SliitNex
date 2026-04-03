const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile, getAllUsers } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { sliitVerify } = require('../middleware/sliitVerify');
const { themeGenMiddleware } = require('../middleware/themeGen');

router.post('/register', (req, res, next) => {
    req.upload.array('profilePictures', 5)(req, res, (err) => {
        if (err) {
            return res.status(400).json({ success: false, message: err.message });
        }
        next();
    });
}, sliitVerify, themeGenMiddleware, registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.get('/users', getAllUsers);

module.exports = router;
