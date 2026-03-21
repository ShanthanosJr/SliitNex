const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const mongoose = require('mongoose');
const { getSuggestedMatches } = require('../services/soulsyncMatching.service');

// Sanitize user data recursively based on incognito context
const sanitizeUser = (userData) => {
    if (!userData) return null;
    let u = userData._doc || userData;
    if (u.isIncognito) {
        return {
            ...u,
            firstName: u.incognitoAlias || 'Anonymous Student',
            lastName: '',
            profilePicture: u.incognitoAvatar || '🕵️‍♂️',
            _realId: u._id // Private usage
        };
    }
    return u;
};

exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.json({ success: true, profile: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getProfileById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password -email -phone');
        
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        let displayUser = { ...user._doc };
        if (displayUser.isIncognito) {
            displayUser.firstName = displayUser.incognitoAlias || 'Anonymous Student';
            displayUser.lastName = '';
            displayUser.profilePicture = displayUser.incognitoAvatar || '🕵️‍♂️';
        }

        res.json({ success: true, profile: displayUser });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const allowedUpdates = ['interests', 'hobbies', 'funActivities', 'relationshipGoals', 'bio', 'vibeTags', 'incognitoAlias', 'incognitoAvatar'];
        const updates = {};
        for (const key of allowedUpdates) {
            if (req.body[key] !== undefined) updates[key] = req.body[key];
        }

        const user = await User.findByIdAndUpdate(req.user._id, updates, { returnDocument: 'after' });
        res.json({ success: true, profile: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.toggleIncognito = async (req, res) => {
    try {
        const { isIncognito, incognitoAlias, incognitoAvatar } = req.body;
        const updates = { isIncognito };
        if (incognitoAlias) updates.incognitoAlias = incognitoAlias;
        if (incognitoAvatar) updates.incognitoAvatar = incognitoAvatar;

        const user = await User.findByIdAndUpdate(req.user._id, updates, { returnDocument: 'after' });
        res.json({ success: true, profile: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getMatches = async (req, res) => {
    try {
        // req.query for pagination & filtering
        const matches = await getSuggestedMatches(req.user._id, req.query);
        // Expose limit/pagination
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const paginated = matches.slice((page - 1) * limit, page * limit);

        res.json({ success: true, matches: paginated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getConversations = async (req, res) => {
    try {
        const conversations = await Conversation.find({ participants: req.user._id })
            .populate('participants', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar')
            .sort({ lastUpdated: -1 });

        // Build clean conversations array applying incognito filter for other participant
        const responseList = conversations.map(c => {
            const doc = c._doc;
            doc.participants = doc.participants.map(p => {
                if (p._id.toString() === req.user._id.toString()) return p; // Show my own reality
                return sanitizeUser(p);
            });
            return doc;
        });

        res.json({ success: true, conversations: responseList });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getConversationById = async (req, res) => {
    try {
        const conversation = await Conversation.findOne({ _id: req.params.id, participants: req.user._id })
            .populate('participants', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar');

        if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });

        const messages = await Message.find({ conversationId: conversation._id }).sort({ createdAt: 1 });

        // Ensure incognito sanitization
        const doc = conversation._doc;
        doc.participants = doc.participants.map(p => {
            if (p._id.toString() === req.user._id.toString()) return p;
            return sanitizeUser(p);
        });

        res.json({ success: true, conversation: doc, messages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Start or Send Msg
exports.sendMessage = async (req, res) => {
    try {
        const { conversationId, receiverId, content } = req.body;

        let convId = conversationId;

        // If no conversationId, we are starting a chat, need to create Conversation
        if (!convId && receiverId) {
            // Check if conversation already exists (cast receiverId to ObjectId for $all query to match properly)
            let existing = await Conversation.findOne({
                participants: { $all: [req.user._id, new mongoose.Types.ObjectId(receiverId)] }
            });
            if (existing) {
                convId = existing._id;
            } else {
                const newConv = await Conversation.create({
                    participants: [req.user._id, receiverId],
                    lastMessage: content
                });
                convId = newConv._id;
            }
        }

        if (!convId) return res.status(400).json({ success: false, message: "Missing conversationId or receiverId" });

        const message = await Message.create({
            conversationId: convId,
            sender: req.user._id,
            content
        });

        // Update conversation last updated
        await Conversation.findByIdAndUpdate(convId, { lastMessage: content, lastUpdated: new Date() });

        // Clone doc and restore plain-text content
        const msgDoc = { ...message._doc, content: content };

        // Emit via Socket.IO
        if (req.io) {
            // we will emit to all participants in this conversation room
            req.io.to(convId.toString()).emit('receive_message', msgDoc);

            // For new conversations, we might want to tell the user they've been added
            if (receiverId) {
                req.io.to(receiverId.toString()).emit('new_conversation_refresh');
            }
        }

        // Return message unencrypted via API
        res.status(201).json({ success: true, message: msgDoc, conversationId: convId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.swipeProfile = async (req, res) => {
    try {
        const { targetUserId, action } = req.body;
        if (!['like', 'pass', 'superlike'].includes(action)) {
            return res.status(400).json({ success: false, message: 'Invalid action' });
        }

        const currentUser = await User.findById(req.user._id);
        const targetUser = await User.findById(targetUserId);

        if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

        // Record the swipe on current user
        const existingSwipe = currentUser.swipes.find(s => s.targetUserId.toString() === targetUserId);
        if (!existingSwipe) {
            currentUser.swipes.push({ targetUserId, action });
            await currentUser.save();
        }

        let isMatch = false;

        // If 'like' or 'superlike', check if mutual
        if (action === 'like' || action === 'superlike') {
            const mutualSwipe = (targetUser.swipes || []).find(
                s => s.targetUserId.toString() === currentUser._id.toString() && (s.action === 'like' || s.action === 'superlike')
            );
            
            if (mutualSwipe) {
                isMatch = true;
                
                // Add connections
                currentUser.connections.push({ userId: targetUserId, status: 'accepted' });
                targetUser.connections.push({ userId: currentUser._id, status: 'accepted' });
                
                // Bump trust scores slightly for mutual connection
                currentUser.trustScore = Math.min(100, (currentUser.trustScore || 50) + 2);
                targetUser.trustScore = Math.min(100, (targetUser.trustScore || 50) + 2);

                await currentUser.save();
                await targetUser.save();
            }
        }

        res.json({ success: true, isMatch, targetUserId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getConnections = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('connections.userId', 'firstName lastName age year semester profilePicture isIncognito incognitoAlias incognitoAvatar');
        
        let accepted = [];
        let pending = [];
        let saved = [];
        
        // Also populate saved profiles in a similar way if requested
        if (user.savedProfiles && user.savedProfiles.length > 0) {
            const populatedSaved = await User.find({ _id: { $in: user.savedProfiles } }).select('firstName lastName age year semester profilePicture isIncognito incognitoAlias incognitoAvatar');
            
            saved = populatedSaved.map(su => {
                let displayUser = { ...su._doc };
                if (displayUser.isIncognito) {
                    displayUser.firstName = displayUser.incognitoAlias || 'Anonymous Student';
                    displayUser.lastName = '';
                    displayUser.profilePicture = displayUser.incognitoAvatar || '🕵️‍♂️';
                }
                return displayUser;
            });
        }

        (user.connections || []).forEach(conn => {
            if (!conn.userId) return; // if user deleted
            let displayUser = { ...conn.userId._doc };
            
            // Apply incognito masking logic
            if (displayUser.isIncognito) {
                displayUser.firstName = displayUser.incognitoAlias || 'Anonymous Student';
                displayUser.lastName = '';
                displayUser.profilePicture = displayUser.incognitoAvatar || '🕵️‍♂️';
            }
            
            if (conn.status === 'accepted') accepted.push(displayUser);
            if (conn.status === 'pending') pending.push(displayUser);
        });

        res.json({ success: true, connections: { accepted, pending, saved } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.saveProfile = async (req, res) => {
    try {
        const { targetUserId } = req.body;
        const currentUser = await User.findById(req.user._id);

        const alreadySaved = currentUser.savedProfiles.includes(targetUserId);
        
        if (alreadySaved) {
            currentUser.savedProfiles = currentUser.savedProfiles.filter(id => id.toString() !== targetUserId);
        } else {
            currentUser.savedProfiles.push(targetUserId);
        }

        await currentUser.save();
        
        res.json({ success: true, isSaved: !alreadySaved });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
