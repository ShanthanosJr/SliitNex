const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const soulsyncController = require('../controllers/soulsync.controller');

// Profile & Settings Routes
router.get('/profile/me', protect, soulsyncController.getProfile);
router.get('/profile/:id', protect, soulsyncController.getProfileById);
router.patch('/profile', protect, soulsyncController.updateProfile);
router.patch('/incognito', protect, soulsyncController.toggleIncognito);

// Match & Discovery Routes
router.get('/matches', protect, soulsyncController.getMatches);
router.post('/swipe', protect, soulsyncController.swipeProfile);
router.post('/save', protect, soulsyncController.saveProfile);
router.get('/connections', protect, soulsyncController.getConnections);

// Conversations & Chat Routes
router.get('/conversations', protect, soulsyncController.getConversations);
router.get('/conversations/:id', protect, soulsyncController.getConversationById);
// Start chat from scratch (discovery route payload)
router.post('/conversations/message', protect, soulsyncController.sendMessage);

router.post('/conversations/:id/message', protect, (req, res, next) => {
    // Inject ID into body to adapt to the generic sendMessage controller signature
    req.body.conversationId = req.params.id;
    next();
}, soulsyncController.sendMessage);

module.exports = router;
