const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Group = require('../models/Group');
const Community = require('../models/Community');
const mongoose = require('mongoose');
const { getSuggestedMatches } = require('../services/soulsyncMatching.service');
const { decryptMessage } = require('../utils/crypto');

// Sanitize user data recursively based on incognito context
const sanitizeUser = (userData) => {
    if (!userData) return null;
    let u = (typeof userData.toObject === 'function') ? userData.toObject() : (userData._doc || userData);
    
    // Log profile picture size if it's large (over 100KB)
    if (u.profilePicture && u.profilePicture.length > 102400) {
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
            interests, hobbies, funActivities, relationshipGoals, bio, vibeTags,
            incognitoAlias, incognitoAvatar, profilePicture
        } = req.body;

        // Validation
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
        if (interests !== undefined) updates.interests = Array.isArray(interests) ? interests : (interests ? interests.split(',').map(i => i.trim()).filter(i => i) : []);
        if (hobbies !== undefined) updates.hobbies = Array.isArray(hobbies) ? hobbies : (hobbies ? hobbies.split(',').map(h => h.trim()).filter(h => h) : []);
        if (funActivities !== undefined) updates.funActivities = funActivities;
        if (relationshipGoals !== undefined) updates.relationshipGoals = relationshipGoals;
        if (bio !== undefined) updates.bio = bio;
        if (vibeTags !== undefined) updates.vibeTags = Array.isArray(vibeTags) ? vibeTags : (vibeTags ? vibeTags.split(',').map(v => v.trim()).filter(v => v) : []);
        if (incognitoAlias !== undefined) updates.incognitoAlias = incognitoAlias;
        if (incognitoAvatar !== undefined) updates.incognitoAvatar = incognitoAvatar;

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

exports.getConversationByParticipant = async (req, res) => {
    try {
        const { userId } = req.params;
        const existing = await Conversation.findOne({
            participants: { $all: [req.user._id, new mongoose.Types.ObjectId(userId)] }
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
        
        // Get communities user is a member of
        const userCommunities = await Community.find({ members: userId }).select('_id');
        const communityIds = userCommunities.map(c => c._id);
        
        // Get groups user is a member of
        const userGroups = await Group.find({ members: userId }).select('_id');
        const groupIds = userGroups.map(g => g._id);

        const conversations = await Conversation.find({ 
            $or: [
                { participants: userId },
                { communityId: { $in: communityIds } },
                { groupId: { $in: groupIds } }
            ],
            deletedBy: { $ne: userId }
        })
        .populate('participants', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar')
        .populate('communityId', 'name avatar description')
        .populate('groupId', 'name avatar description')
        .sort({ lastUpdated: -1 });

        if (conversations.length === 0) {
            return res.json({ success: true, conversations: [] });
        }

        // Get user's last read times
        const user = await User.findById(userId).select('lastReadTimes');

        // Build clean conversations array
        const responseList = await Promise.all(conversations.map(async c => {
            const doc = c.toObject();
            
            const conversationType = doc.type || 'private';
            doc.type = conversationType;

            if (conversationType === 'private') {
                const currentUserIdStr = userId.toString();
                // Find other participant before sanitization to ensure we have the data
                const otherParticipantRaw = doc.participants.find(p => p._id.toString() !== currentUserIdStr);
                
                if (otherParticipantRaw) {
                    doc.displayName = `${otherParticipantRaw.firstName || ''} ${otherParticipantRaw.lastName || ''}`.trim();
                    doc.displayAvatar = otherParticipantRaw.profilePicture;
                    
                    // Fallback if name is empty
                    if (!doc.displayName) doc.displayName = 'SoulSync Connection';
                }

                // Now sanitize participants for the response
                doc.participants = doc.participants.map(p => {
                    if (p._id.toString() === currentUserIdStr) return p; 
                    return sanitizeUser(p);
                });
            } else if (conversationType === 'community' && doc.communityId) {
                doc.displayName = doc.communityId.name;
                doc.displayAvatar = doc.communityId.avatar;
            } else if (conversationType === 'group' && doc.groupId) {
                doc.displayName = doc.groupId.name;
                doc.displayAvatar = doc.groupId.avatar;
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
            
            // Add boolean flags for UI convenience
            doc.isPinned = (c.pinnedBy || []).some(id => id.toString() === userId.toString());
            doc.isFavorite = (c.favoriteBy || []).some(id => id.toString() === userId.toString());
            
            return doc;
        }));

        // Sort by Pinned first, then by Last Updated (already handled by DB sort but Pinned should override)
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

        const isPinned = conversation.pinnedBy.includes(userId);
        if (isPinned) {
            conversation.pinnedBy = conversation.pinnedBy.filter(uid => uid.toString() !== userId.toString());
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

        const isFavorite = conversation.favoriteBy.includes(userId);
        if (isFavorite) {
            conversation.favoriteBy = conversation.favoriteBy.filter(uid => uid.toString() !== userId.toString());
        } else {
            conversation.favoriteBy.push(userId);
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

        if (!conversation.deletedBy.includes(userId)) {
            conversation.deletedBy.push(userId);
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
        const userId = req.user._id;
        
        // Find conversation where user is either a participant OR a member of the community/group
        const conversation = await Conversation.findById(req.params.id)
            .populate('participants', 'firstName lastName profilePicture isIncognito incognitoAlias incognitoAvatar')
            .populate('communityId')
            .populate('groupId');

        if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });

        // Authorization check
        let isAuthorized = conversation.participants.some(p => p._id.toString() === userId.toString());
        if (!isAuthorized && conversation.type === 'community' && conversation.communityId) {
            isAuthorized = conversation.communityId.members.some(m => m.toString() === userId.toString());
        }
        if (!isAuthorized && conversation.type === 'group' && conversation.groupId) {
            isAuthorized = conversation.groupId.members.some(m => m.toString() === userId.toString());
        }

        if (!isAuthorized) return res.status(403).json({ success: false, message: 'Not authorized to view this conversation' });

        const messages = await Message.find({ conversationId: conversation._id })
            .populate('sender', 'firstName lastName _id')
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
        const conversationType = doc.type || 'private';
        doc.type = conversationType;

        const currentUserIdStr = req.user._id.toString();

        // Set a display name and avatar for the response BEFORE sanitizing
        if (conversationType === 'private') {
            const otherParticipantRaw = doc.participants.find(p => p._id.toString() !== currentUserIdStr);
            if (otherParticipantRaw) {
                doc.displayName = `${otherParticipantRaw.firstName || ''} ${otherParticipantRaw.lastName || ''}`.trim();
                doc.displayAvatar = otherParticipantRaw.profilePicture;
            }
        } else if (conversationType === 'community' && doc.communityId) {
            doc.displayName = doc.communityId.name;
            doc.displayAvatar = doc.communityId.avatar;
        } else if (conversationType === 'group' && doc.groupId) {
            doc.displayName = doc.groupId.name;
            doc.displayAvatar = doc.groupId.avatar;
        }

        // Now sanitize participants for the response
        doc.participants = doc.participants.map(p => {
            if (p._id.toString() === currentUserIdStr) return p;
            return sanitizeUser(p);
        });

        // Add boolean flags for UI convenience
        doc.isPinned = (conversation.pinnedBy || []).some(id => id.toString() === currentUserIdStr);
        doc.isFavorite = (conversation.favoriteBy || []).some(id => id.toString() === currentUserIdStr);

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

// Start or Send Msg
exports.sendMessage = async (req, res) => {
    const start = Date.now();
    try {
        const { conversationId, receiverId, communityId, groupId, content, type = 'text', mediaUrl, fileName, fileSize, duration } = req.body;

        let convId = conversationId;

        // If no conversationId, check for other identifiers
        if (!convId) {
            if (receiverId) {
                // Private chat
                let existing = await Conversation.findOne({
                    type: 'private',
                    participants: { $all: [req.user._id, new mongoose.Types.ObjectId(receiverId)] }
                });
                if (existing) {
                    convId = existing._id;
                } else {
                    const newConv = await Conversation.create({
                        type: 'private',
                        participants: [req.user._id, receiverId],
                        lastMessage: type === 'text' ? content : `[${type}]`
                    });
                    convId = newConv._id;
                }
            } else if (communityId) {
                // Community chat
                let existing = await Conversation.findOne({ type: 'community', communityId });
                if (existing) {
                    convId = existing._id;
                } else {
                    const newConv = await Conversation.create({
                        type: 'community',
                        communityId,
                        lastMessage: type === 'text' ? content : `[${type}]`
                    });
                    convId = newConv._id;
                }
            } else if (groupId) {
                // Group chat
                let existing = await Conversation.findOne({ type: 'group', groupId });
                if (existing) {
                    convId = existing._id;
                } else {
                    const newConv = await Conversation.create({
                        type: 'group',
                        groupId,
                        lastMessage: type === 'text' ? content : `[${type}]`
                    });
                    convId = newConv._id;
                }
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
            duration
        });

        // Update conversation last updated
        const lastMessageText = type === 'text' ? content : `[${type}]`;
        await Conversation.findByIdAndUpdate(convId, { lastMessage: lastMessageText, lastUpdated: new Date() });

        // Clone doc and restore plain-text content for text messages
        const msgDoc = { ...message._doc };
        if (type === 'text' && content) {
            msgDoc.content = content;
        }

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

        // Check if already swiped
        const existingSwipe = currentUser.swipes.find(s => s.targetUserId.toString() === targetUserId.toString());
        if (existingSwipe) {
            console.log('Already swiped this user');
            return res.json({ success: true, isMatch: false, targetUserId, message: 'Already swiped' });
        }

        // Record the swipe on current user
        currentUser.swipes.push({ targetUserId, action });
        await currentUser.save();

        let isMatch = false;
        let connectionStatus = 'none';

        // If 'like' or 'superlike', handle connection logic
        if (action === 'like' || action === 'superlike') {
            console.log('Processing like/superlike...');
            
            const mutualSwipe = (targetUser.swipes || []).find(
                s => s.targetUserId.toString() === currentUser._id.toString() && (s.action === 'like' || s.action === 'superlike')
            );

            // 1. Ensure current user has an 'accepted' entry for this swipe
            const cHasAcc = currentUser.connections.some(c => c.userId.toString() === targetUserId.toString() && c.status === 'accepted');
            if (!cHasAcc) {
                currentUser.connections.push({ userId: new mongoose.Types.ObjectId(targetUserId), status: 'accepted' });
            }

            if (mutualSwipe) {
                console.log('IT\'S A MATCH!');
                isMatch = true;
                connectionStatus = 'accepted';
                
                // Clear any pending statuses for current user
                currentUser.connections = currentUser.connections.filter(c => !(c.userId.toString() === targetUserId.toString() && c.status === 'pending'));

                // 2. Ensure target user has an 'accepted' entry
                const tHasAcc = targetUser.connections.some(c => c.userId.toString() === currentUser._id.toString() && c.status === 'accepted');
                if (!tHasAcc) {
                    // Remove pending if it exists before adding accepted
                    targetUser.connections = targetUser.connections.filter(c => !(c.userId.toString() === currentUser._id.toString() && c.status === 'pending'));
                    targetUser.connections.push({ userId: new mongoose.Types.ObjectId(currentUser._id), status: 'accepted' });
                }
                
                // Bump trust scores
                currentUser.trustScore = Math.min(100, (currentUser.trustScore || 50) + 2);
                targetUser.trustScore = Math.min(100, (targetUser.trustScore || 50) + 2);
            } else {
                console.log('Not a match yet - ensuring pending for target user');
                connectionStatus = 'pending';
                // 3. Ensure target user has a 'pending' entry if they haven't liked back yet
                const alreadyHasConnection = targetUser.connections.some(c => c.userId.toString() === currentUser._id.toString());
                if (!alreadyHasConnection) {
                    targetUser.connections.push({ userId: currentUser._id, status: 'pending' });
                }
            }

            await currentUser.save();
            await targetUser.save();
        }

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
            select: 'firstName lastName age year semester profilePicture isIncognito incognitoAlias incognitoAvatar trustScore interests hobbies vibeTags relationshipGoals'
        });
        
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
                .select('firstName lastName age year semester profilePicture isIncognito incognitoAlias incognitoAvatar trustScore interests hobbies vibeTags relationshipGoals');
            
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
            let su = conn.userId.toObject();
            
            // Log profile picture size
            if (su.profilePicture && su.profilePicture.length > 102400) {
                console.warn(`[SoulSync] Large profile picture in connections for ${su._id}: ${Math.round(su.profilePicture.length / 1024)} KB`);
            }

            let displayUser = {
                ...su,
                _id: su._id.toString()
            };
            
            // Apply incognito masking logic
            if (displayUser.isIncognito) {
                displayUser.firstName = displayUser.incognitoAlias || 'Anonymous Student';
                displayUser.lastName = '';
                displayUser.profilePicture = displayUser.incognitoAvatar || '🕵️‍♂️';
            }
            
            if (conn.status === 'accepted') {
                accepted.push(displayUser);
            }
            if (conn.status === 'pending') {
                pending.push(displayUser);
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

        // Fetch groups and communities
        const groups = await Group.find({ members: req.user._id }).populate('members', 'firstName lastName profilePicture');
        
        // Return all public communities so users can discover and join them
        const communities = await Community.find({ 
            $or: [
                { isPublic: true },
                { members: req.user._id }
            ]
        }).populate('members', 'firstName lastName profilePicture');

        console.log('[SoulSync] getConnections took', Date.now() - start, 'ms');
        res.json({ success: true, connections: { accepted, pending, saved, groups, communities } });
    } catch (error) {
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

        await currentUser.save();
        console.log('Saved profiles updated. New count:', currentUser.savedProfiles.length);
        console.log('========================');
        
        console.log('[SoulSync] saveProfile took', Date.now() - start, 'ms');
        res.json({ success: true, isSaved: !alreadySaved, targetUserId });
    } catch (error) {
        console.error('Save profile error:', error);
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
        const existingConnection = currentUser.connections.find(c => c.userId.toString() === targetUserId);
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
        const mutualConnection = targetUser.connections.find(c => c.userId.toString() === currentUser._id.toString());
        let isMutual = false;
        
        if (mutualConnection && mutualConnection.status === 'accepted') {
            isMutual = true;
        } else {
            // Add pending connection for target user
            if (!mutualConnection) {
                targetUser.connections.push({ userId: currentUser._id, status: 'pending' });
            }
        }
        
        await currentUser.save();
        await targetUser.save();
        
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

// Decline connection request
exports.declineConnection = async (req, res) => {
    try {
        const { targetUserId } = req.body;
        const userId = req.user._id;

        const currentUser = await User.findById(userId);
        const targetUser = await User.findById(targetUserId);

        if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

        // Remove from connections (pending/accepted)
        currentUser.connections = currentUser.connections.filter(c => c.userId.toString() !== targetUserId.toString());
        targetUser.connections = targetUser.connections.filter(c => c.userId.toString() !== userId.toString());

        // Remove swipes to allow them to show up in discovery again (optional)
        currentUser.swipes = currentUser.swipes.filter(s => s.targetUserId.toString() !== targetUserId.toString());
        targetUser.swipes = targetUser.swipes.filter(s => s.targetUserId.toString() !== userId.toString());

        await currentUser.save();
        await targetUser.save();

        res.json({ success: true, message: 'Connection request declined' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Unconnect with user
exports.unconnectUser = async (req, res) => {
    try {
        const { targetUserId } = req.body;
        const userId = req.user._id;

        const currentUser = await User.findById(userId);
        const targetUser = await User.findById(targetUserId);

        if (!targetUser) return res.status(404).json({ success: false, message: 'User not found' });

        // Remove from connections
        currentUser.connections = currentUser.connections.filter(c => c.userId.toString() !== targetUserId.toString());
        targetUser.connections = targetUser.connections.filter(c => c.userId.toString() !== userId.toString());

        // Also remove from swipes to allow them to show up in discovery again later (optional, but cleaner)
        currentUser.swipes = currentUser.swipes.filter(s => s.targetUserId.toString() !== targetUserId.toString());
        targetUser.swipes = targetUser.swipes.filter(s => s.targetUserId.toString() !== userId.toString());

        await currentUser.save();
        await targetUser.save();

        res.json({ success: true, message: 'Successfully unconnected' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Create a new group
exports.createGroup = async (req, res) => {
    try {
        const { name, description, members } = req.body;
        const newGroup = await Group.create({
            name,
            description,
            members: [...new Set([...members, req.user._id])],
            createdBy: req.user._id
        });
        res.status(201).json({ success: true, group: newGroup });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Join a community
exports.joinCommunity = async (req, res) => {
    try {
        const { id } = req.params;
        const community = await Community.findById(id);
        if (!community) return res.status(404).json({ success: false, message: 'Community not found' });

        if (!community.members.includes(req.user._id)) {
            community.members.push(req.user._id);
            // First member to join (or creator) becomes admin by default if no admins exist
            if (!community.admins || community.admins.length === 0) {
                community.admins = [req.user._id];
            }
            await community.save();
            
            // Ensure community conversation exists
            const existingConv = await Conversation.findOne({ type: 'community', communityId: id });
            if (!existingConv) {
                await Conversation.create({
                    type: 'community',
                    communityId: id,
                    lastMessage: 'Community created'
                });
            }
        }
        res.json({ success: true, message: 'Joined community' });
    } catch (error) {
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

// Get detailed community info
exports.getCommunityById = async (req, res) => {
    try {
        const { id } = req.params;
        const community = await Community.findById(id)
            .populate('members', 'firstName lastName profilePicture incognitoAlias incognitoAvatar isIncognito')
            .populate('admins', 'firstName lastName profilePicture')
            .populate('subgroups', 'name avatar description');
        
        if (!community) return res.status(404).json({ success: false, message: 'Community not found' });
        
        // Sanitize members for privacy
        const sanitizedMembers = community.members.map(m => sanitizeUser(m));
        
        const communityObj = community.toObject();
        communityObj.members = sanitizedMembers;
        
        res.json({ success: true, community: communityObj });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Create a subgroup within a community
exports.createSubgroup = async (req, res) => {
    try {
        const { communityId, name, description, members } = req.body;
        
        // Check if requester is admin of the community
        const community = await Community.findById(communityId);
        if (!community) return res.status(404).json({ success: false, message: 'Community not found' });
        
        const isAdmin = community.admins.some(adminId => adminId.toString() === req.user._id.toString());
        if (!isAdmin) return res.status(403).json({ success: false, message: 'Only community admins can create subgroups' });
        
        const newGroup = await Group.create({
            name,
            description,
            members: [...new Set([...(members || []), req.user._id])],
            createdBy: req.user._id
        });
        
        community.subgroups.push(newGroup._id);
        await community.save();
        
        // Create conversation for subgroup
        await Conversation.create({
            type: 'group',
            groupId: newGroup._id,
            lastMessage: `Subgroup ${name} created`
        });
        
        res.status(201).json({ success: true, group: newGroup });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
