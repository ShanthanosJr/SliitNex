const mongoose = require('mongoose');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Community = require('../models/Community');
const Story = require('../models/Story');
const Post = require('../models/Post');
const { createNotification } = require('../utils/notification');
const { addReputation } = require('../utils/reputation');
const { encryptMessage, decryptMessage } = require('../utils/crypto');
const { getSuggestedMatches } = require('../services/soulsyncMatching.service');

// Sanitize user data recursively based on incognito context
const sanitizeUser = (userData) => {
    if (!userData) return null;

    // Handle Case where userData is just an ID (not populated)
    if (typeof userData === 'string') return { _id: userData, firstName: 'User', lastName: '' };
    if (userData instanceof mongoose.Types.ObjectId) return { _id: userData.toString(), firstName: 'User', lastName: '' };

    let u = (typeof userData.toObject === 'function') ? userData.toObject() : (userData._doc || userData);

    if (!u || !u._id) return { _id: String(u || userData), firstName: 'User', lastName: '' };

    // Log profile picture size if it's large (over 100KB)
    if (u.profilePicture && typeof u.profilePicture === 'string' && u.profilePicture.length > 102400) {
        console.warn(`[SoulSync] Large profile picture detected for user ${u._id}: ${Math.round(u.profilePicture.length / 1024)} KB`);
    }

    if (u.isIncognito) {
        return {
            ...u,
            _id: u._id.toString(),
            firstName: u.incognitoAlias || 'Anonymous Student',
            lastName: '',
            profilePicture: u.incognitoAvatar || '🕵️‍♂️',
            _realId: u._id.toString() // Private usage
        };
    }

    // Ensure ID is a string for all users
    return {
        ...u,
        _id: u._id.toString()
    };
};

exports.getProfile = async (req, res) => {
    const start = Date.now();
    try {
        const user = await User.findById(req.user._id);
        console.log('[SoulSync] getProfile took', Date.now() - start, 'ms');
        res.json({ success: true, profile: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getProfileById = async (req, res) => {
    const start = Date.now();
    try {
        const user = await User.findById(req.params.id)
            .select('-password -email -phone');

        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        let displayUser = user.toObject();

        // Log profile picture size
        if (displayUser.profilePicture && displayUser.profilePicture.length > 102400) {
            console.warn(`[SoulSync] Large profile picture in getProfileById for ${user._id}: ${Math.round(displayUser.profilePicture.length / 1024)} KB`);
        }

        if (displayUser.isIncognito) {
            displayUser.firstName = displayUser.incognitoAlias || 'Anonymous Student';
            displayUser.lastName = '';
            displayUser.profilePicture = displayUser.incognitoAvatar || '🕵️‍♂️';
        }

        // Always ensure _id is a string
        displayUser._id = user._id.toString();

        console.log('[SoulSync] getProfileById took', Date.now() - start, 'ms');
        res.json({ success: true, profile: displayUser });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    const start = Date.now();
    try {
        const {
            firstName, lastName, phone, age, year, semester,
            interests, hobbies, funActivities, relationshipGoals, bio, vibeTags,
            incognitoAlias, incognitoAvatar, profilePicture,
            favoriteGenres, favoriteArtists, favoriteTracks, musicProfileUrl
        } = req.body;

        // Validation
        if (firstName && /[0-9!@#$%^&*(),.?":{}|<>]/.test(firstName)) {
            return res.status(400).json({ success: false, message: 'First name cannot contain numbers or symbols' });
        }
        if (lastName && /[0-9!@#$%^&*(),.?":{}|<>]/.test(lastName)) {
            return res.status(400).json({ success: false, message: 'Last name cannot contain numbers or symbols' });
        }
        if (phone && !/^(\+94|0)7[0-9]{8}$/.test(phone)) {
            return res.status(400).json({ success: false, message: 'Invalid phone number format' });
        }
        if (age && (age < 18 || age > 100)) {
            return res.status(400).json({ success: false, message: 'You must be at least 18 years old' });
        }
        if (year && (year < 1 || year > 4)) {
            return res.status(400).json({ success: false, message: 'Year must be between 1 and 4' });
        }
        if (semester && (semester < 1 || semester > 2)) {
            return res.status(400).json({ success: false, message: 'Semester must be 1 or 2' });
        }
        if (bio && bio.length > 500) {
            return res.status(400).json({ success: false, message: 'Bio must be less than 500 characters' });
        }
        if (incognitoAlias && incognitoAlias.length > 50) {
            return res.status(400).json({ success: false, message: 'Incognito alias must be less than 50 characters' });
        }
        if (relationshipGoals && !['friends', 'study partner', 'networking', 'relationship', ''].includes(relationshipGoals)) {
            return res.status(400).json({ success: false, message: 'Invalid relationship goals selection' });
        }

        const updates = {};

        // Handle profile pictures
        if (req.files && req.files.length > 0) {
            updates.profilePictures = req.files.map(file => `/uploads/${file.filename}`);
            updates.profilePicture = updates.profilePictures[0]; // Keep backward compatibility
        } else if (profilePicture !== undefined) {
            updates.profilePicture = profilePicture;
            updates.profilePictures = profilePicture ? [profilePicture] : [];
        }

        // Handle other fields
        if (firstName !== undefined) updates.firstName = firstName;
        if (lastName !== undefined) updates.lastName = lastName;
        if (phone !== undefined) updates.phone = phone;
        if (age !== undefined) updates.age = parseInt(age);
        if (year !== undefined) updates.year = parseInt(year);
        if (semester !== undefined) updates.semester = parseInt(semester);
        if (interests !== undefined) updates.interests = Array.isArray(interests) ? interests : (interests ? interests.split(',').map(i => i.trim()).filter(i => i) : []);
        if (hobbies !== undefined) updates.hobbies = Array.isArray(hobbies) ? hobbies : (hobbies ? hobbies.split(',').map(h => h.trim()).filter(h => h) : []);
        if (funActivities !== undefined) updates.funActivities = Array.isArray(funActivities) ? funActivities : (funActivities ? funActivities.split(',').map(f => f.trim()).filter(f => f) : []);
        if (relationshipGoals !== undefined) updates.relationshipGoals = relationshipGoals;
        if (bio !== undefined) updates.bio = bio;
        if (vibeTags !== undefined) updates.vibeTags = Array.isArray(vibeTags) ? vibeTags : (vibeTags ? vibeTags.split(',').map(v => v.trim()).filter(v => v) : []);
        if (incognitoAlias !== undefined) updates.incognitoAlias = incognitoAlias;
        if (incognitoAvatar !== undefined) updates.incognitoAvatar = incognitoAvatar;

        // Music fields
        if (favoriteGenres !== undefined) {
            let genres = favoriteGenres;
            try { if (typeof genres === 'string' && (genres.startsWith('[') || genres.startsWith('{'))) genres = JSON.parse(genres); } catch (e) {}
            updates.favoriteGenres = Array.isArray(genres) ? genres : (genres ? String(genres).split(',').map(g => g.trim()).filter(Boolean) : []);
        }

        if (favoriteArtists !== undefined) {
            let artists = favoriteArtists;
            try { if (typeof artists === 'string' && (artists.startsWith('[') || artists.startsWith('{'))) artists = JSON.parse(artists); } catch (e) {}
            updates.favoriteArtists = Array.isArray(artists) ? artists : (artists ? String(artists).split(',').map(a => a.trim()).filter(Boolean) : []);
        }
        if (favoriteTracks !== undefined) {
            try {
                if (Array.isArray(favoriteTracks)) {
                    updates.favoriteTracks = favoriteTracks.map(t => {
                        try { return typeof t === 'string' ? JSON.parse(t) : t; }
                        catch (e) { return t; }
                    });
                } else {
                    updates.favoriteTracks = typeof favoriteTracks === 'string' ? JSON.parse(favoriteTracks) : favoriteTracks;
                }
            } catch (e) {
                updates.favoriteTracks = Array.isArray(favoriteTracks) ? favoriteTracks : [];
            }
        }
        if (musicProfileUrl !== undefined) updates.musicProfileUrl = musicProfileUrl;



        const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
        console.log('[SoulSync] updateProfile took', Date.now() - start, 'ms');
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

        const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true });
        res.json({ success: true, profile: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getMatches = async (req, res) => {
    const start = Date.now();
    try {
        // req.query for pagination & filtering
        const matches = await getSuggestedMatches(req.user._id, req.query);
        // Expose limit/pagination
        const page = parseInt(req.query.page) || 1;
        // Increase limit when searching to show more results
        const isSearching = req.query.name || req.query.interests || req.query.hobbies || req.query.vibeTags;
        const limit = parseInt(req.query.limit) || (isSearching ? 50 : 20);
        const paginated = matches.slice((page - 1) * limit, page * limit);

        console.log('[SoulSync] getMatches took', Date.now() - start, 'ms');
        res.json({ success: true, matches: paginated });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getSecondLookMatches = async (req, res) => {
    const start = Date.now();
    try {
        const { calculateMatchScore } = require('../services/soulsyncMatching.service');
        const User = require('../models/User');

        const currentUser = await User.findById(req.user._id);
        if (!currentUser) return res.status(404).json({ success: false, message: 'User not found' });

        // Calculate 24 hours ago
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        // Find users that were passed, are eligible for second chance, and the swipe was > 24h ago
        const eligiblePasses = (currentUser.swipes || []).filter(s => 
            s.action === 'pass' && 
            s.isSecondChanceEligible !== false &&
            s.createdAt <= twentyFourHoursAgo
        ).map(s => s.targetUserId);

        if (eligiblePasses.length === 0) {
            return res.json({ success: true, matches: [] });
        }

        // Fetch those users (excluding blocked users)
        const blockedUsers = currentUser.blockedUsers || [];
        const potentialUsers = await User.find({
            _id: { $in: eligiblePasses, $nin: blockedUsers }
        }).select('firstName lastName age gender interests hobbies bio profilePicture profilePictures relationshipGoals year semester isIncognito incognitoAlias incognitoAvatar trustScore vibeTags favoriteGenres favoriteArtists favoriteTracks musicProfileUrl');

        // Score them purely using the base algorithm
        const scoredMatches = potentialUsers.map(targetUser => {
            const { score, commonInterests, commonHobbies, commonGenres, commonArtists, musicScore } = calculateMatchScore(currentUser, targetUser);
            
            let displayData = targetUser.toObject();

            // Apply Incognito Sanitize logic for the discovery feed
            if (targetUser.isIncognito) {
                displayData.firstName = targetUser.incognitoAlias || 'Anonymous Student';
                displayData.lastName = '';
                displayData.profilePicture = targetUser.incognitoAvatar || '🕵️‍♂️';
            }

            return {
                profile: displayData,
                score: Math.min(100, score),
                commonInterests,
                commonHobbies,
                commonGenres,
                commonArtists,
                musicScore
            };
        });

        // Mix it up slightly so it feels fresh if there are many candidates, limit to 10
        // Sort randomly to emulate "discovery" rather than strict best-match ordered
        scoredMatches.sort(() => 0.5 - Math.random());
        const candidates = scoredMatches.slice(0, 10);

        console.log('[SoulSync] getSecondLookMatches found', candidates.length, 'candidates. Took', Date.now() - start, 'ms');
        res.json({ success: true, matches: candidates });

    } catch (error) {
        console.error('getSecondLookMatches error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getConversationByParticipant = async (req, res) => {
    try {
        const { userId } = req.params;
        const existing = await Conversation.findOne({
            participants: { $all: [req.user._id, new mongoose.Types.ObjectId(userId)] },
            type: 'dm'
        });
        if (!existing) {
            return res.json({ success: true, conversationId: null });
        }
        res.json({ success: true, conversationId: existing._id.toString() });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getConversations = async (req, res) => {
    const start = Date.now();
    try {
        const userId = req.user._id;

        // Find conversations where user is a participant AND NOT hidden
        const conversations = await Conversation.find({
            participants: userId,
            hiddenFor: { $ne: userId }
        })
            .populate('participants', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar relationshipGoals')
            .sort({ lastUpdated: -1 });

        if (conversations.length === 0) {
            console.log('[SoulSync] getConversations early exit (0 conversations)');
            return res.json({ success: true, conversations: [] });
        }

        // Get user's last read times
        const user = await User.findById(userId).select('lastReadTimes');

        // Build clean conversations array applying incognito filter for other participant
        const responseList = await Promise.all(conversations.map(async c => {
            const doc = c.toObject();

            if (doc.type === 'dm') {
                doc.participants = (doc.participants || []).map(p => {
                    if (!p) return null;
                    const pId = p._id ? p._id.toString() : p.toString();
                    if (pId === userId.toString()) return p;
                    return sanitizeUser(p);
                }).filter(Boolean);
            } else {
                doc.participants = (doc.participants || []).map(p => {
                    if (!p) return null;
                    const pId = p._id ? p._id.toString() : p.toString();
                    if (pId === userId.toString()) return p;
                    return sanitizeUser(p);
                }).filter(Boolean);
            }

            // Calculate unread count
            const lastReadEntry = user.lastReadTimes.find(lrt => lrt.conversationId.toString() === c._id.toString());
            const lastRead = lastReadEntry ? lastReadEntry.timestamp : new Date(0);
            const unreadCount = await Message.countDocuments({
                conversationId: c._id,
                sender: { $ne: userId },
                createdAt: { $gt: lastRead }
            });

            doc.unreadCount = unreadCount;

            // Add feature flags
            doc.isPinned = c.pinnedBy.some(id => id.toString() === userId.toString());
            doc.isFavorite = c.favoritedBy.some(id => id.toString() === userId.toString());

            return doc;
        }));

        // Sort by isPinned first, then lastUpdated
        responseList.sort((a, b) => {
            if (a.isPinned && !b.isPinned) return -1;
            if (!a.isPinned && b.isPinned) return 1;
            return new Date(b.lastUpdated) - new Date(a.lastUpdated);
        });

        console.log('[SoulSync] getConversations took', Date.now() - start, 'ms');
        res.json({ success: true, conversations: responseList });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.togglePinConversation = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;
        const conversation = await Conversation.findById(id);

        if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });

        const isPinned = conversation.pinnedBy.some(pid => pid.toString() === userId.toString());

        if (isPinned) {
            conversation.pinnedBy = conversation.pinnedBy.filter(pid => pid.toString() !== userId.toString());
        } else {
            conversation.pinnedBy.push(userId);
        }

        await conversation.save();
        res.json({ success: true, isPinned: !isPinned });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.toggleFavoriteConversation = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;
        const conversation = await Conversation.findById(id);

        if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });

        const isFavorite = conversation.favoritedBy.some(fid => fid.toString() === userId.toString());

        if (isFavorite) {
            conversation.favoritedBy = conversation.favoritedBy.filter(fid => fid.toString() !== userId.toString());
        } else {
            conversation.favoritedBy.push(userId);
        }

        await conversation.save();
        res.json({ success: true, isFavorite: !isFavorite });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteConversation = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;
        const conversation = await Conversation.findById(id);

        if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });

        // Soft delete for this user
        if (!conversation.hiddenFor.some(hid => hid.toString() === userId.toString())) {
            conversation.hiddenFor.push(userId);
        }

        await conversation.save();
        res.json({ success: true, message: 'Conversation deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


exports.getConversationById = async (req, res) => {
    const start = Date.now();
    try {
        const conversation = await Conversation.findOne({ _id: req.params.id, participants: req.user._id })
            .populate('participants', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar relationshipGoals');

        if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });

        const messages = await Message.find({ conversationId: conversation._id })
            .populate('sender', 'firstName lastName _id profilePicture isIncognito incognitoAlias incognitoAvatar')
            .populate('reactions.userId', 'firstName lastName _id')
            .sort({ createdAt: 1 });

        // Manually decrypt text message content
        const decryptedMessages = messages.map(msg => {
            const msgObj = msg.toObject();
            if (msgObj.type === 'text' && msgObj.content) {
                msgObj.content = decryptMessage(msgObj.content);
            }
            return msgObj;
        });

        // Ensure incognito sanitization
        const doc = conversation.toObject();
        doc.participants = (doc.participants || []).map(p => {
            if (!p) return null;
            const pId = p._id ? p._id.toString() : p.toString();
            if (pId === req.user._id.toString()) return p;
            return sanitizeUser(p);
        }).filter(Boolean);

        // Update last read time efficiently
        await User.updateOne(
            { _id: req.user._id },
            { $pull: { lastReadTimes: { conversationId: conversation._id } } }
        );
        await User.updateOne(
            { _id: req.user._id },
            { $push: { lastReadTimes: { conversationId: conversation._id, timestamp: new Date() } } }
        );

        console.log('[SoulSync] getConversationById took', Date.now() - start, 'ms');
        res.json({ success: true, conversation: doc, messages: decryptedMessages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getMusicFeed = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('connections');
        const acceptedConnections = user.connections
            .filter(c => c.status === 'accepted')
            .map(c => c.userId);

        if (acceptedConnections.length === 0) {
            return res.json({ success: true, tracks: [] });
        }

        const connections = await User.find({ _id: { $in: acceptedConnections } })
            .select('firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar favoriteTracks');

        const allTracks = [];
        connections.forEach(conn => {
            if (conn.favoriteTracks && conn.favoriteTracks.length > 0) {
                conn.favoriteTracks.forEach(track => {
                    allTracks.push({
                        ...track.toObject(),
                        addedBy: sanitizeUser(conn)
                    });
                });
            }
        });

        // Deduplicate tracks by URL
        const uniqueTracks = [];
        const seenUrls = new Set();
        allTracks.forEach(t => {
            if (!seenUrls.has(t.url)) {
                seenUrls.add(t.url);
                uniqueTracks.push(t);
            }
        });

        res.json({ success: true, tracks: uniqueTracks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


// Start or Send Msg
exports.sendMessage = async (req, res) => {
    const start = Date.now();
    try {
        const { conversationId, receiverId, content, type = 'text', mediaUrl, fileName, fileSize, duration } = req.body;

        let convId = conversationId;

        // If no conversationId, we are starting a chat, need to create Conversation
        if (!convId && receiverId) {
            // Check if conversation already exists (cast receiverId to ObjectId for $all query to match properly)
            let existing = await Conversation.findOne({
                participants: { $all: [req.user._id, new mongoose.Types.ObjectId(receiverId)] },
                type: 'dm'
            });
            if (existing) {
                convId = existing._id;
            } else {
                const newConv = await Conversation.create({
                    participants: [req.user._id, receiverId],
                    lastMessage: type === 'text' ? content : `[${type}]`
                });
                convId = newConv._id;
            }
        }

        if (!convId) return res.status(400).json({ success: false, message: "Missing conversationId or receiverId" });

        const message = await Message.create({
            conversationId: convId,
            sender: req.user._id,
            content: type === 'text' ? content : undefined,
            type,
            mediaUrl,
            fileName,
            fileSize,
            duration,
            music: type === 'music' ? req.body.music : undefined,
            storyReply: req.body.storyReply // storyId, mediaUrl, mediaType, caption
        });

        // Update conversation last updated
        const lastMessageText = type === 'text' ? content : `[${type}]`;
        await Conversation.findByIdAndUpdate(convId, { lastMessage: lastMessageText, lastUpdated: new Date() });

        // Clone doc and restore plain-text content for text messages
        const msgDoc = { ...message._doc };
        if (type === 'text' && content) {
            msgDoc.content = content;
        }
        // Remove storyReply if it has no meaningful data (Mongoose initialises subdocuments
        // as empty objects {} which causes the frontend to show the story-reply banner on
        // every subsequent message in the same conversation).
        if (!msgDoc.storyReply || !msgDoc.storyReply.storyId) {
            delete msgDoc.storyReply;
        }

        // Emit via Socket.IO
        if (req.io) {
            // we will emit to all participants in this conversation room
            req.io.to(convId.toString()).emit('receive_message', msgDoc);

            // For new conversations, notify the target user
            if (receiverId) {
                req.io.to(receiverId.toString()).emit('new_conversation_refresh');

                // Trigger a real-time notification for the first message
                await createNotification(
                    receiverId,
                    `New message from ${req.user.firstName}`,
                    type === 'text' ? content.slice(0, 50) + (content.length > 50 ? '...' : '') : `Sent you a ${type}`,
                    'Soul-Sync',
                    req.io,
                    `/soulsync/chat/${convId}`
                );
            }
        }

        // Award +1 trust for every message sent (encourages active engagement)
        await addReputation(req.user._id, 1, 'Sent a message in Soul-Sync', 'Soul-Sync');

        // Return message unencrypted via API
        console.log('[SoulSync] sendMessage took', Date.now() - start, 'ms');
        res.status(201).json({ success: true, message: msgDoc, conversationId: convId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.swipeProfile = async (req, res) => {
    const start = Date.now();
    try {
        const { targetUserId, action } = req.body;
        console.log('=== SWIPE REQUEST ===');
        console.log('Current User ID:', req.user._id);
        console.log('Target User ID:', targetUserId);
        console.log('Action:', action);

        if (!['like', 'pass', 'superlike'].includes(action)) {
            return res.status(400).json({ success: false, message: 'Invalid action' });
        }

        const currentUser = await User.findById(req.user._id);
        const targetUser = await User.findById(targetUserId);

        if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

        console.log('Current user swipes count:', currentUser.swipes.length);

        // Check if already swiped
        const existingSwipeIndex = currentUser.swipes.findIndex(s => {
            const match = s.targetUserId?.toString() === targetUserId.toString();
            return match;
        });

        const existingSwipe = existingSwipeIndex !== -1 ? currentUser.swipes[existingSwipeIndex] : null;

        if (existingSwipe) {
            console.log('Already swiped this user. Existing action:', existingSwipe.action, 'New action:', action);
            if (existingSwipe.action === action) {
                // Second Look Hard Pass Logic
                if (action === 'pass') {
                    console.log('Recording hard pass for Second Look.');
                    currentUser.swipes[existingSwipeIndex].isSecondChanceEligible = false;
                    await currentUser.save({ validateBeforeSave: false });
                    return res.json({ success: true, isMatch: false, targetUserId, message: 'Hard pass recorded. Will not show again.' });
                }
                return res.json({ success: true, isMatch: false, targetUserId, message: 'Already swiped' });
            } else {
                // Update the existing swipe
                console.log('Updating swipe action from', existingSwipe.action, 'to', action);
                currentUser.swipes[existingSwipeIndex].action = action;
                currentUser.swipes[existingSwipeIndex].isSecondChanceEligible = false; // Avoid showing in Second Look again after changing mind
            }
        } else {
            // Record the swipe on current user
            console.log('Adding new swipe:', { targetUserId, action });
            currentUser.swipes.push({ targetUserId, action });
        }

        await currentUser.save({ validateBeforeSave: false });
        console.log('Swipe saved successfully');

        let isMatch = false;
        let connectionStatus = 'none';

        // If 'like' or 'superlike', check if mutual and add connections
        if (action === 'like' || action === 'superlike') {
            console.log('Checking for mutual swipe...');
            const mutualSwipe = (targetUser.swipes || []).find(
                s => {
                    const match = s.targetUserId?.toString() === currentUser._id.toString() && (s.action === 'like' || s.action === 'superlike');
                    console.log('Target swiped current user?', s.targetUserId, 'vs', currentUser._id, '- Action:', s.action, '- Match:', match);
                    return match;
                }
            );

            // Always add accepted for current user (their like)
            const cHasAcc = currentUser.connections.find(c => c.userId?.toString() === targetUserId && c.status === 'accepted');
            if (!cHasAcc) {
                currentUser.connections.push({ userId: new mongoose.Types.ObjectId(targetUserId), status: 'accepted' });
                console.log('Added accepted connection for current user');
            }

            if (mutualSwipe) {
                console.log('IT\'S A MATCH!');
                isMatch = true;
                connectionStatus = 'accepted';

                // Clear any pending statuses before accepting
                currentUser.connections = currentUser.connections.filter(c => !(c.userId?.toString() === targetUser._id.toString() && c.status === 'pending'));

                // Add accepted connections for target user
                const tHasAcc = targetUser.connections.find(c => c.userId?.toString() === currentUser._id.toString() && c.status === 'accepted');
                if (!tHasAcc) {
                    targetUser.connections.push({ userId: new mongoose.Types.ObjectId(currentUser._id), status: 'accepted' });
                    console.log('Added accepted connection for target user');
                }

                // Add Reputation points (+25 for mutual match)
                await addReputation(currentUser._id, 25, `New match with ${targetUser.firstName}`, 'Soul-Sync');
                await addReputation(targetUser._id, 25, `New match with ${currentUser.firstName}`, 'Soul-Sync');

                // Trigger Notifications
                await createNotification(
                    currentUser._id,
                    "It's a Match! ✦",
                    `You and ${targetUser.firstName} liked each other. Start a conversation!`,
                    'Soul-Sync',
                    req.io,
                    '/soulsync/connections'
                );
                await createNotification(
                    targetUser._id,
                    "It's a Match! ✦",
                    `You and ${currentUser.firstName} liked each other. Start a conversation!`,
                    'Soul-Sync',
                    req.io,
                    '/soulsync/connections'
                );
            } else {
                console.log('Not a match yet - adding pending connection');
                // Store a pending connection alert for the target user
                const alreadyPending = targetUser.connections.find(c => c.userId?.toString() === currentUser._id.toString());
                if (!alreadyPending) {
                    targetUser.connections.push({ userId: currentUser._id, status: 'pending' });
                    console.log('Pending connection added to target user');
                    
                    // Notify target user of the new interest
                    await createNotification(
                        targetUserId,
                        "New Interest! ✦",
                        "Someone is interested in connecting with you. Peek in your connections!",
                        'Soul-Sync',
                        req.io,
                        '/soulsync/connections'
                    );
                }
                connectionStatus = 'pending';
            }

            await currentUser.save({ validateBeforeSave: false });
            await targetUser.save({ validateBeforeSave: false });
            console.log('Users saved with connections');
        } else {
            console.log('Action was pass - no connection changes');
        }

        console.log('Response:', { success: true, isMatch, targetUserId, connectionStatus });
        console.log('====================');

        console.log('[SoulSync] swipeProfile took', Date.now() - start, 'ms');
        res.json({ success: true, isMatch, targetUserId, connectionStatus });
    } catch (error) {
        console.error('Swipe error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getConnections = async (req, res) => {
    const start = Date.now();
    try {
        const user = await User.findById(req.user._id).populate({
            path: 'connections.userId',
            select: 'firstName lastName age year semester profilePicture isIncognito incognitoAlias incognitoAvatar trustScore interests hobbies vibeTags relationshipGoals connections favoriteGenres favoriteArtists favoriteTracks musicProfileUrl'
        });

        if (!user) {
            return res.status(404).json({ success: false, message: 'User profile not found' });
        }

        // Remove heavy JSON stringify logging
        // console.log('User connections:', JSON.stringify(user.connections, null, 2));

        let accepted = [];
        let pending = [];
        let saved = [];

        // Get search filters from query params
        const { name, interests, hobbies, vibeTags, relationshipGoals } = req.query;

        // Populate saved profiles without filters first
        if (user.savedProfiles && user.savedProfiles.length > 0) {
            const populatedSaved = await User.find({ _id: { $in: user.savedProfiles } })
                .select('firstName lastName age year semester profilePicture isIncognito incognitoAlias incognitoAvatar trustScore interests hobbies vibeTags relationshipGoals connections favoriteGenres favoriteArtists favoriteTracks musicProfileUrl');

            // Apply search filters to the populated array
            let filteredSaved = populatedSaved;
            if (name) {
                const nameRegex = new RegExp(name, 'i');
                filteredSaved = filteredSaved.filter(su =>
                    nameRegex.test(su.firstName) ||
                    nameRegex.test(su.lastName) ||
                    (su.incognitoAlias && nameRegex.test(su.incognitoAlias))
                );
            }
            if (interests) {
                const interestsRegex = new RegExp(interests, 'i');
                filteredSaved = filteredSaved.filter(su => su.interests?.some(i => interestsRegex.test(i)));
            }
            if (hobbies) {
                const hobbiesRegex = new RegExp(hobbies, 'i');
                filteredSaved = filteredSaved.filter(su => su.hobbies?.some(h => hobbiesRegex.test(h)));
            }
            if (vibeTags) {
                const vibeTagsRegex = new RegExp(vibeTags, 'i');
                filteredSaved = filteredSaved.filter(su => su.vibeTags?.some(v => vibeTagsRegex.test(v)));
            }
            if (relationshipGoals && relationshipGoals !== 'any') {
                filteredSaved = filteredSaved.filter(su => su.relationshipGoals === relationshipGoals);
            }

            console.log('Saved profiles count:', filteredSaved.length);

            saved = filteredSaved.map(su => {
                let s = su.toObject();
                let displayUser = {
                    ...s,
                    _id: s._id.toString()
                };
                delete displayUser.connections;

                if (displayUser.isIncognito) {
                    displayUser.firstName = displayUser.incognitoAlias || 'Anonymous Student';
                    displayUser.lastName = '';
                    displayUser.profilePicture = displayUser.incognitoAvatar || '🕵️‍♂️';
                }
                return displayUser;
            });
        }

        (user.connections || []).forEach(conn => {
            if (!conn.userId) return;

            let su = (typeof conn.userId.toObject === 'function') ? conn.userId.toObject() : (conn.userId._doc || conn.userId);

            if (!su || (!su._id && typeof su !== 'string')) return;

            // Log profile picture size
            if (su.profilePicture && typeof su.profilePicture === 'string' && su.profilePicture.length > 102400) {
                console.warn(`[SoulSync] Large profile picture in connections for ${su._id || 'unknown'}: ${Math.round(su.profilePicture.length / 1024)} KB`);
            }

            let displayUser = {
                ...su,
                _id: (su._id || su).toString()
            };

            // Apply incognito masking logic
            if (displayUser.isIncognito) {
                displayUser.firstName = displayUser.incognitoAlias || 'Anonymous Student';
                displayUser.lastName = '';
                displayUser.profilePicture = displayUser.incognitoAvatar || '🕵️‍♂️';
            }

            if (conn.status === 'accepted') {
                const isMutual = su.connections && su.connections.some(c =>
                    c.userId?.toString() === user._id.toString() && c.status === 'accepted'
                );

                delete displayUser.connections;

                if (isMutual) {
                    accepted.push(displayUser);
                } else {
                    displayUser.isOutgoingRequest = true;
                    pending.push(displayUser);
                }
            } else if (conn.status === 'pending') {
                delete displayUser.connections;
                displayUser.isOutgoingRequest = false;
                pending.push(displayUser);
            } else {
                delete displayUser.connections;
            }
        });

        // Apply search filters to the lists if present
        if (name) {
            const nameRegex = new RegExp(name, 'i');
            accepted = accepted.filter(u =>
                nameRegex.test(u.firstName) ||
                nameRegex.test(u.lastName) ||
                (u.incognitoAlias && nameRegex.test(u.incognitoAlias))
            );
            pending = pending.filter(u =>
                nameRegex.test(u.firstName) ||
                nameRegex.test(u.lastName) ||
                (u.incognitoAlias && nameRegex.test(u.incognitoAlias))
            );
        }
        if (interests) {
            const interestsRegex = new RegExp(interests, 'i');
            accepted = accepted.filter(u => u.interests?.some(i => interestsRegex.test(i)));
            pending = pending.filter(u => u.interests?.some(i => interestsRegex.test(i)));
        }
        if (hobbies) {
            const hobbiesRegex = new RegExp(hobbies, 'i');
            accepted = accepted.filter(u => u.hobbies?.some(h => hobbiesRegex.test(h)));
            pending = pending.filter(u => u.hobbies?.some(h => hobbiesRegex.test(h)));
        }
        if (vibeTags) {
            const vibeTagsRegex = new RegExp(vibeTags, 'i');
            accepted = accepted.filter(u => u.vibeTags?.some(v => vibeTagsRegex.test(v)));
            pending = pending.filter(u => u.vibeTags?.some(v => vibeTagsRegex.test(v)));
        }
        if (relationshipGoals && relationshipGoals !== 'any') {
            accepted = accepted.filter(u => u.relationshipGoals === relationshipGoals);
            pending = pending.filter(u => u.relationshipGoals === relationshipGoals);
        }

        // Fetch Groups and Communities with search filtering
        const groupQuery = {
            participants: req.user._id,
            type: 'group'
        };
        if (name) groupQuery.name = { $regex: name, $options: 'i' };

        const groups = await Conversation.find(groupQuery)
            .populate('participants', 'firstName lastName profilePicture');

        const communityConvQuery = {
            participants: req.user._id,
            type: 'community'
        };
        const communityConvs = await Conversation.find(communityConvQuery);
        const joinedCommunityNames = communityConvs.map(c => c.name);

        const communityMatchQuery = {};
        if (name) communityMatchQuery.name = { $regex: name, $options: 'i' };
        
        const allCommunities = await Community.find(communityMatchQuery);
        
        const communities = [];
        const discoverableCommunities = [];
        
        allCommunities.forEach(comm => {
            if (joinedCommunityNames.includes(comm.name)) {
                communities.push(comm);
            } else {
                discoverableCommunities.push(comm);
            }
        });

        console.log('[SoulSync] getConnections took', Date.now() - start, 'ms');
        res.json({ success: true, connections: { accepted, pending, saved, groups, communities, discoverableCommunities } });
    } catch (error) {
        console.error('Get connections error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.saveProfile = async (req, res) => {
    const start = Date.now();
    try {
        const { targetUserId } = req.body;
        console.log('=== SAVE PROFILE REQUEST ===');
        console.log('Current User ID:', req.user._id);
        console.log('Target User ID to save:', targetUserId);

        const currentUser = await User.findById(req.user._id);
        console.log('Current saved profiles count:', currentUser.savedProfiles.length);

        const alreadySaved = currentUser.savedProfiles.includes(targetUserId);
        console.log('Already saved?', alreadySaved);

        if (alreadySaved) {
            console.log('Removing from saved');
            currentUser.savedProfiles = currentUser.savedProfiles.filter(id => id.toString() !== targetUserId.toString());
        } else {
            console.log('Adding to saved');
            currentUser.savedProfiles.push(new mongoose.Types.ObjectId(targetUserId));
        }

        await currentUser.save({ validateBeforeSave: false });
        console.log('Saved profiles updated. New count:', currentUser.savedProfiles.length);
        console.log('========================');

        console.log('[SoulSync] saveProfile took', Date.now() - start, 'ms');
        res.json({ success: true, isSaved: !alreadySaved, targetUserId });
    } catch (error) {
        console.error('Save profile error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Remove connection between current user and target user
exports.removeConnection = async (req, res) => {
    try {
        const { targetUserId } = req.params;
        const userId = req.user._id;

        // 1. Remove from connections array for both users
        await User.findByIdAndUpdate(userId, {
            $pull: { connections: { userId: targetUserId } }
        });
        await User.findByIdAndUpdate(targetUserId, {
            $pull: { connections: { userId: userId } }
        });

        // 2. Remove from swipes array for both users (to allow re-swiping later)
        await User.findByIdAndUpdate(userId, {
            $pull: { swipes: { targetUserId: targetUserId } }
        });
        await User.findByIdAndUpdate(targetUserId, {
            $pull: { swipes: { targetUserId: userId } }
        });

        // 3. Find and hide the conversation
        const conversation = await Conversation.findOne({
            participants: { $all: [userId, targetUserId] }
        });

        if (conversation) {
            if (!conversation.hiddenFor.some(hid => hid.toString() === userId.toString())) {
                conversation.hiddenFor.push(userId);
                await conversation.save();
            }
        }

        res.json({ success: true, message: 'Connection removed successfully' });
    } catch (error) {
        console.error('Remove connection error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Check connection status between current user and target user
exports.checkConnectionStatus = async (req, res) => {
    try {
        const { targetUserId } = req.params;
        const currentUser = await User.findById(req.user._id);

        // Check if users are connected
        const connection = currentUser.connections.find(c => c.userId.toString() === targetUserId);
        const isConnected = connection && connection.status === 'accepted';
        const isPending = connection && connection.status === 'pending';

        // Check if profile is saved/bookmarked
        const isSaved = currentUser.savedProfiles.includes(targetUserId);

        res.json({
            success: true,
            connectionStatus: {
                isConnected,
                isPending,
                isSaved
            }
        });
    } catch (error) {
        console.error('Check connection status error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Connect with another user (like action)
exports.connectUser = async (req, res) => {
    try {
        const { targetUserId } = req.body;
        const currentUser = await User.findById(req.user._id);
        const targetUser = await User.findById(targetUserId);

        if (!targetUser) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Check if already connected
        const existingConnection = currentUser.connections.find(c => c.userId?.toString() === targetUserId);
        if (existingConnection && existingConnection.status === 'accepted') {
            return res.json({ success: true, message: 'Already connected' });
        }

        // Add accepted connection for current user
        if (!existingConnection) {
            currentUser.connections.push({ userId: new mongoose.Types.ObjectId(targetUserId), status: 'accepted' });
        } else {
            existingConnection.status = 'accepted';
        }

        // Check if target user has liked current user (mutual connection)
        const mutualConnection = targetUser.connections.find(c => c.userId?.toString() === currentUser._id.toString());
        let isMutual = false;

        if (mutualConnection && mutualConnection.status === 'accepted') {
            isMutual = true;
        } else {
            // Add pending connection for target user
            if (!mutualConnection) {
                targetUser.connections.push({ userId: currentUser._id, status: 'pending' });
            }
        }

        await currentUser.save({ validateBeforeSave: false });
        await targetUser.save({ validateBeforeSave: false });

        // Notifications
        if (isMutual) {
            // Reputation for both users on mutual connection
            await addReputation(currentUser._id, 30, `Mutual connection with ${targetUser.firstName}`, 'Soul-Sync');
            await addReputation(targetUser._id, 30, `Mutual connection with ${currentUser.firstName}`, 'Soul-Sync');

            await createNotification(
                currentUser._id,
                "Mutual Connection! ✦",
                `You and ${targetUser.firstName} are now connected.`,
                'Soul-Sync',
                req.io,
                '/soulsync/connections'
            );
            await createNotification(
                targetUser._id,
                "Mutual Connection! ✦",
                `You and ${currentUser.firstName} are now connected.`,
                'Soul-Sync',
                req.io,
                '/soulsync/connections'
            );
        } else {
            // Only notify target user of the request
            await createNotification(
                targetUser._id,
                "New Connection Request",
                `${req.user.firstName} wants to connect with you.`,
                'Soul-Sync',
                req.io,
                '/soulsync/connections'
            );
        }

        res.json({
            success: true,
            isMutual,
            message: isMutual ? 'Mutual connection established!' : 'Connection request sent!'
        });
    } catch (error) {
        console.error('Connect user error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Add reaction to message
exports.addReaction = async (req, res) => {
    try {
        const { messageId } = req.params;
        const { emoji } = req.body;

        const message = await Message.findById(messageId);
        if (!message) {
            return res.status(404).json({ success: false, message: 'Message not found' });
        }

        // Check if user already reacted with this emoji
        const existingReaction = message.reactions.find(
            r => r.userId.toString() === req.user._id.toString() && r.emoji === emoji
        );

        if (existingReaction) {
            return res.status(400).json({ success: false, message: 'Already reacted with this emoji' });
        }

        // Add reaction
        message.reactions.push({
            userId: req.user._id,
            emoji
        });

        await message.save();

        // Earn reputation for reacting (small but consistent engagement signal)
        await addReputation(req.user._id, 1, 'Reacted to a message in Soul-Sync', 'Soul-Sync');

        // Emit via Socket.IO
        if (req.io) {
            req.io.to(message.conversationId.toString()).emit('message_reaction', {
                messageId,
                reaction: { userId: req.user._id, emoji }
            });
        }

        res.json({ success: true, message: 'Reaction added' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Remove reaction from message
exports.removeReaction = async (req, res) => {
    try {
        const { messageId, emoji } = req.params;

        const message = await Message.findById(messageId);
        if (!message) {
            return res.status(404).json({ success: false, message: 'Message not found' });
        }

        // Remove reaction
        message.reactions = message.reactions.filter(
            r => !(r.userId.toString() === req.user._id.toString() && r.emoji === emoji)
        );

        await message.save();

        // Emit via Socket.IO
        if (req.io) {
            req.io.to(message.conversationId.toString()).emit('message_reaction_removed', {
                messageId,
                userId: req.user._id,
                emoji
            });
        }

        res.json({ success: true, message: 'Reaction removed' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Upload media files
exports.uploadMedia = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, message: 'No files uploaded' });
        }

        const uploadedFiles = [];

        for (const file of req.files) {
            // In a real app, you'd upload to cloud storage (AWS S3, Cloudinary, etc.)
            // For now, we'll use local storage with a simple URL
            const fileUrl = `/uploads/${file.filename}`;
            const fileType = file.mimetype.startsWith('image/') ? 'image' :
                file.mimetype.startsWith('video/') ? 'video' :
                file.mimetype.startsWith('audio/') ? 'audio' : 'document';

            uploadedFiles.push({
                url: fileUrl,
                type: fileType,
                filename: file.originalname,
                size: file.size,
                mimetype: file.mimetype
            });
        }

        res.json({ success: true, files: uploadedFiles });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ─── Group & Community Management ───────────────────────────────────────────

exports.createGroup = async (req, res) => {
    try {
        const { name, participantIds, description } = req.body;
        const userId = req.user._id;

        if (!name || !participantIds || participantIds.length < 1) {
            return res.status(400).json({ success: false, message: 'Group name and at least one participant are required' });
        }

        // Add creator to participants
        const participants = Array.from(new Set([...participantIds, userId.toString()]));

        const conversation = await Conversation.create({
            name,
            type: 'group',
            description,
            participants,
            admin: userId,
            lastMessage: `Group "${name}" created`
        });

        // Add Reputation points for creator (+50 for creating a group/community)
        await addReputation(userId, 50, `Created group: ${name}`, 'Soul-Sync');

        // Trigger Notification for creator
        await createNotification(
            userId,
            "Group Created Successfully! ✦",
            `Your new group "${name}" is ready. Start chatting!`,
            'Soul-Sync',
            req.io,
            `/soulsync/chat/${conversation._id}`
        );

        // Notify other participants
        const otherParticipants = participants.filter(id => id.toString() !== userId.toString());
        for (const pId of otherParticipants) {
            await createNotification(
                pId,
                "You joined a new group!",
                `${req.user.firstName} added you to the group "${name}".`,
                'Soul-Sync',
                req.io,
                `/soulsync/chat/${conversation._id}`
            );
        }

        res.status(201).json({ success: true, conversation });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.createCommunity = async (req, res) => {
    try {
        const { name, description, category, icon } = req.body;
        const userId = req.user._id;

        if (!name || !description) {
            return res.status(400).json({ success: false, message: 'Name and description are required' });
        }

        // Check if community with same name exists
        const existing = await Community.findOne({ name });
        if (existing) {
            return res.status(400).json({ success: false, message: 'A community with this name already exists' });
        }

        // 1. Create the Conversation first
        const conversation = await Conversation.create({
            name,
            type: 'community',
            participants: [userId],
            groupIcon: icon || '🌍',
            description,
            lastMessage: `Community "${name}" created`
        });

        // 2. Create the Community document
        const community = await Community.create({
            name,
            description,
            category: category || 'General',
            icon: icon || '🌍',
            conversationId: conversation._id,
            isPublic: true,
            memberCount: 1
        });

        // Add Reputation points for creator (+75 for creating a community)
        await addReputation(userId, 75, `Started a new community: ${name}`, 'Soul-Sync');

        // Trigger Notification
        await createNotification(
            userId,
            "Community Created! ✦",
            `Your community "${name}" is now live for everyone to join.`,
            'Soul-Sync',
            req.io,
            `/soulsync/chat/${conversation._id}`
        );

        res.status(201).json({ success: true, community, conversation });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getGroups = async (req, res) => {
    try {
        const groups = await Conversation.find({
            participants: req.user._id,
            type: 'group'
        }).populate('participants', 'firstName lastName profilePicture');

        res.json({ success: true, groups });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.leaveGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const userId = req.user._id;

        const conversation = await Conversation.findById(groupId);
        if (!conversation || conversation.type !== 'group') {
            return res.status(404).json({ success: false, message: 'Group not found' });
        }

        // Remove the user from the participants
        conversation.participants = conversation.participants.filter(p => p.toString() !== userId.toString());
        await conversation.save();

        res.json({ success: true, message: 'Left group successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getCommunities = async (req, res) => {
    try {
        // Find communities the user is a member of (via conversations)
        const conversations = await Conversation.find({
            participants: req.user._id,
            type: 'community'
        });

        const communityIds = conversations.map(c => c.name); // Using name as a link for now or we could use metadata
        const communities = await Community.find({ name: { $in: communityIds } });

        res.json({ success: true, communities });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getDiscoverableCommunities = async (req, res) => {
    try {
        const communities = await Community.find({ isPublic: true });
        res.json({ success: true, communities });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.joinCommunity = async (req, res) => {
    try {
        const { communityId } = req.params;
        const userId = req.user._id;

        const community = await Community.findById(communityId);
        if (!community) return res.status(404).json({ success: false, message: 'Community not found' });

        let conversation = await Conversation.findById(community.conversationId);
        if (!conversation) {
            // Create if missing (sanity check)
            conversation = await Conversation.create({
                name: community.name,
                type: 'community',
                participants: [userId],
                groupIcon: community.icon,
                description: community.description
            });
            community.conversationId = conversation._id;
            await community.save();
        } else {
            if (!conversation.participants.includes(userId)) {
                conversation.participants.push(userId);
                await conversation.save();
            }
        }

        community.memberCount = conversation.participants.length;
        await community.save();

        // Add Reputation points (+20 for joining community)
        await addReputation(userId, 20, `Joined community: ${community.name}`, 'Soul-Sync');

        // Trigger Notification
        await createNotification(
            userId,
            "Welcome to the Community!",
            `You are now a member of ${community.name}. Start exploring!`,
            'Soul-Sync',
            req.io,
            `/soulsync/chat/${community.conversationId}`
        );

        res.json({ success: true, message: `Joined ${community.name}` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.leaveCommunity = async (req, res) => {
    try {
        const { communityId } = req.params;
        const userId = req.user._id;

        const community = await Community.findById(communityId);
        if (!community) return res.status(404).json({ success: false, message: 'Community not found' });

        const conversation = await Conversation.findById(community.conversationId);
        if (conversation) {
            conversation.participants = conversation.participants.filter(p => p.toString() !== userId.toString());
            await conversation.save();
            community.memberCount = conversation.participants.length;
            await community.save();
        }

        res.json({ success: true, message: `Left ${community.name}` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Story Feed Controllers ---

exports.createStory = async (req, res) => {
    try {
        const { mediaUrl, mediaType, caption } = req.body;
        if (!mediaUrl || !mediaType) {
            return res.status(400).json({ success: false, message: 'Media URL and type are required' });
        }

        const story = await Story.create({
            author: req.user._id,
            media: { url: mediaUrl, type: mediaType },
            caption,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

        await addReputation(req.user._id, 5, 'Shared a story on Soul-Sync', 'Soul-Sync');

        res.status(201).json({ success: true, story });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getStories = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId).select('connections');
        const acceptedConnections = user.connections
            .filter(c => c.status === 'accepted')
            .map(c => c.userId);

        // Include self and mutual connections
        const authors = [userId, ...acceptedConnections];

        const stories = await Story.find({
            author: { $in: authors },
            expiresAt: { $gt: new Date() }
        })
        .populate('author', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar')
        .sort({ createdAt: 1 });

        // Group stories by author
        const grouped = stories.reduce((acc, story) => {
            const authorId = story.author._id.toString();
            if (!acc[authorId]) {
                acc[authorId] = {
                    author: sanitizeUser(story.author),
                    stories: []
                };
            }
            acc[authorId].stories.push(story);
            return acc;
        }, {});

        res.json({ success: true, grouped: Object.values(grouped) });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteStory = async (req, res) => {
    try {
        const story = await Story.findById(req.params.id);
        if (!story) return res.status(404).json({ success: false, message: 'Story not found' });

        if (story.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await Story.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Story deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Post Feed Controllers ---

exports.createPost = async (req, res) => {
    try {
        const { text, media, visibility } = req.body;
        if (!text) {
            return res.status(400).json({ success: false, message: 'Post text is required' });
        }

        const post = await Post.create({
            author: req.user._id,
            text,
            media: media || [],
            visibility: visibility || 'connections'
        });

        await addReputation(req.user._id, 15, 'Published a post on Soul-Sync', 'Soul-Sync');

        res.status(201).json({ success: true, post });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getPosts = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const userId = req.user._id;
        const user = await User.findById(userId).select('connections');
        const acceptedConnections = user.connections
            .filter(c => c.status === 'accepted')
            .map(c => c.userId);

        const authors = [userId, ...acceptedConnections];

        const posts = await Post.find({ author: { $in: authors } })
            .populate('author', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar')
            .populate('comments.userId', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const sanitizedPosts = posts.map(post => {
            const p = post.toObject();
            p.author = sanitizeUser(p.author);
            p.comments = p.comments.map(c => ({
                ...c,
                userId: sanitizeUser(c.userId)
            }));
            return p;
        });

        const total = await Post.countDocuments({ author: { $in: authors } });

        res.json({
            success: true,
            posts: sanitizedPosts,
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.toggleLikePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

        const isLiked = post.likes.includes(req.user._id);
        if (isLiked) {
            post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
        } else {
            post.likes.push(req.user._id);
            // Earn reputation for liking (encourages engagement)
            await addReputation(req.user._id, 2, 'Liked a post on Soul-Sync', 'Soul-Sync');
            // Notify author if it's not their own post
            if (post.author.toString() !== req.user._id.toString()) {
                // Author earns points when their post is liked
                await addReputation(post.author, 3, `Post liked by ${req.user.firstName}`, 'Soul-Sync');
                await createNotification(
                    post.author,
                    'New Like! ❤️',
                    `${req.user.firstName} liked your post.`,
                    'Soul-Sync',
                    req.io,
                    `/soulsync/feed`
                );
            }
        }

        await post.save();
        res.json({ success: true, isLiked: !isLiked, likeCount: post.likes.length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.commentPost = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ success: false, message: 'Comment text is required' });

        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

        const comment = {
            userId: req.user._id,
            text,
            createdAt: new Date()
        };

        post.comments.push(comment);
        await post.save();

        // Commenter earns reputation for engaging
        await addReputation(req.user._id, 5, 'Commented on a post in Soul-Sync', 'Soul-Sync');

        // Notify author if it's not their own post
        if (post.author.toString() !== req.user._id.toString()) {
            // Post author earns points when someone comments
            await addReputation(post.author, 3, `Post commented on by ${req.user.firstName}`, 'Soul-Sync');
            await createNotification(
                post.author,
                'New Comment! 💬',
                `${req.user.firstName} commented: "${text.substring(0, 20)}..."`,
                'Soul-Sync',
                req.io,
                `/soulsync/feed`
            );
        }

        const populatedPost = await Post.findById(post._id)
            .populate('comments.userId', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar');
        
        const lastComment = populatedPost.comments[populatedPost.comments.length - 1].toObject();
        lastComment.userId = sanitizeUser(lastComment.userId);

        res.json({ success: true, comment: lastComment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

        if (post.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        await Post.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Post deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
