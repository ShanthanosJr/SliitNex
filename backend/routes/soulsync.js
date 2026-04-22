const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const soulsyncController = require('../controllers/soulsync.controller');
const nexiaController = require('../controllers/nexia.controller');

// Nexia AI Companion
router.get('/nexia/context', protect, nexiaController.getContext);
router.post('/nexia/skill', protect, nexiaController.skill);
router.post('/nexia/chat', protect, nexiaController.chat);
router.get('/nexia/sessions', protect, nexiaController.getSessions);
router.get('/nexia/sessions/:id', protect, nexiaController.getSession);
router.patch('/nexia/sessions/:id/pin', protect, nexiaController.togglePinSession);
router.delete('/nexia/sessions/:id', protect, nexiaController.deleteSession);


// Profile & Settings Routes
router.get('/profile/me', protect, soulsyncController.getProfile);
router.get('/profile/:id', protect, soulsyncController.getProfileById);
router.patch('/profile', (req, res, next) => {
    req.upload.array('profilePictures', 5)(req, res, (err) => {
        if (err) {
            return res.status(400).json({ success: false, message: err.message });
        }
        next();
    });
}, protect, soulsyncController.updateProfile);
router.patch('/incognito', protect, soulsyncController.toggleIncognito);

// Match & Discovery Routes
router.get('/matches', protect, soulsyncController.getMatches);
router.get('/second-look', protect, soulsyncController.getSecondLookMatches);
router.post('/swipe', protect, soulsyncController.swipeProfile);
router.post('/save', protect, soulsyncController.saveProfile);
router.post('/connect', protect, soulsyncController.connectUser);
router.get('/connection-status/:targetUserId', protect, soulsyncController.checkConnectionStatus);
router.get('/connections', protect, soulsyncController.getConnections);
router.delete('/connections/:targetUserId', protect, soulsyncController.removeConnection);

// Group & Community Routes
router.post('/groups', protect, soulsyncController.createGroup);
router.get('/groups', protect, soulsyncController.getGroups);
router.post('/groups/:groupId/leave', protect, soulsyncController.leaveGroup);
router.get('/communities', protect, soulsyncController.getCommunities);
router.get('/communities/discover', protect, soulsyncController.getDiscoverableCommunities);
router.post('/communities', protect, soulsyncController.createCommunity);
router.post('/communities/:communityId/join', protect, soulsyncController.joinCommunity);
router.post('/communities/:communityId/leave', protect, soulsyncController.leaveCommunity);

router.get('/music/feed', protect, soulsyncController.getMusicFeed);

// Story Feed Routes
router.post('/stories', protect, soulsyncController.createStory);
router.get('/stories', protect, soulsyncController.getStories);
router.delete('/stories/:id', protect, soulsyncController.deleteStory);

// Post Feed Routes
router.post('/posts', protect, soulsyncController.createPost);
router.get('/posts', protect, soulsyncController.getPosts);
router.post('/posts/:id/like', protect, soulsyncController.toggleLikePost);
router.post('/posts/:id/comment', protect, soulsyncController.commentPost);
router.delete('/posts/:id', protect, soulsyncController.deletePost);


// Conversations & Chat Routes
router.get('/conversations', protect, soulsyncController.getConversations);
// Must be before /:id to avoid param conflict
router.get('/conversations/with/:userId', protect, soulsyncController.getConversationByParticipant);
router.get('/conversations/:id', protect, soulsyncController.getConversationById);
router.patch('/conversations/:id/pin', protect, soulsyncController.togglePinConversation);
router.patch('/conversations/:id/favorite', protect, soulsyncController.toggleFavoriteConversation);
router.delete('/conversations/:id', protect, soulsyncController.deleteConversation);

// Start chat from scratch (discovery route payload)
router.post('/conversations/message', protect, soulsyncController.sendMessage);

router.post('/conversations/:id/message', protect, (req, res, next) => {
    // Inject ID into body to adapt to the generic sendMessage controller signature
    req.body.conversationId = req.params.id;
    next();
}, soulsyncController.sendMessage);

// Message reactions
router.post('/messages/:messageId/reactions', protect, soulsyncController.addReaction);
router.delete('/messages/:messageId/reactions/:emoji', protect, soulsyncController.removeReaction);

// Media upload
router.post('/upload/media', protect, (req, res, next) => {
    req.upload.array('files', 4)(req, res, (err) => {
        if (err) {
            return res.status(400).json({ success: false, message: err.message });
        }
        next();
    });
}, soulsyncController.uploadMedia);

module.exports = router;
