const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const { connectDB, disconnectDB, clearDatabase, generateMockToken } = require('./testSetup');

// ═══════════════════════════════════════════════════════════════
// MOCK MODELS FOR IN-MEMORY TESTING
// ═══════════════════════════════════════════════════════════════

class MockUser {
    static _collection = [];
    static _idCounter = 1;

    constructor(data) {
        Object.assign(this, data);
        if (!this._id) this._id = new mongoose.Types.ObjectId();
        this.toObject = () => ({ ...this });
        this.save = async function() {
            const idx = MockUser._collection.findIndex(u => u._id.toString() === this._id.toString());
            if (idx >= 0) MockUser._collection[idx] = this;
            else MockUser._collection.push(this);
            return this;
        };
    }

    static async create(data) {
        const user = new MockUser({
            ...data,
            swipes: data.swipes || [],
            connections: data.connections || [],
            savedProfiles: data.savedProfiles || [],
            lastReadTimes: data.lastReadTimes || [],
            trustScore: data.trustScore || 50,
            reputationScore: data.reputationScore || 100,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        MockUser._collection.push(user);
        return user;
    }

    static async findById(id) {
        const idStr = id.toString();
        const user = MockUser._collection.find(u => u._id.toString() === idStr);
        if (user) {
            user.select = function() { return this; };
            user.populate = async function() { return this; };
        }
        return user;
    }

    static async findByIdAndUpdate(id, updates, options) {
        const idStr = id.toString();
        const idx = MockUser._collection.findIndex(u => u._id.toString() === idStr);
        if (idx === -1) return null;
        Object.assign(MockUser._collection[idx], updates);
        return MockUser._collection[idx];
    }

    static async updateOne(query, update) {
        const idStr = query._id?.toString();
        const user = MockUser._collection.find(u => u._id.toString() === idStr);
        if (user) {
            if (update.$pull) {
                const key = Object.keys(update.$pull)[0];
                const filter = update.$pull[key];
                user[key] = user[key].filter(item => item.conversationId.toString() !== filter.conversationId.toString());
            }
            if (update.$push) {
                const key = Object.keys(update.$push)[0];
                user[key].push(update.$push[key]);
            }
        }
    }

    static async find(query = {}) {
        let results = MockUser._collection.filter(u => {
            for (const key in query) {
                if (query[key] && query[key].$in) {
                    if (!query[key].$in.map(id => id.toString()).includes(u._id.toString())) return false;
                } else if (u[key] !== query[key]) return false;
            }
            return true;
        });
        results.select = function() { return this; };
        return results;
    }

    static reset() {
        this._collection = [];
        this._idCounter = 1;
    }
}

class MockConversation {
    static _collection = [];
    
    constructor(data) {
        Object.assign(this, data);
        if (!this._id) this._id = new mongoose.Types.ObjectId();
        this.pinnedBy = data.pinnedBy || [];
        this.favoritedBy = data.favoritedBy || [];
        this.hiddenFor = data.hiddenFor || [];
        this.toObject = () => ({ ...this });
        this.save = async function() {
            const idx = MockConversation._collection.findIndex(c => c._id.toString() === this._id.toString());
            if (idx >= 0) MockConversation._collection[idx] = this;
            else MockConversation._collection.push(this);
            return this;
        };
    }

    static async create(data) {
        const conv = new MockConversation({
            ...data,
            lastUpdated: new Date()
        });
        MockConversation._collection.push(conv);
        return conv;
    }

    static async findOne(query) {
        const conv = MockConversation._collection.find(c => {
            if (query.participants && query.participants.$all) {
                return query.participants.$all.every(id => c.participants.map(p => p.toString()).includes(id.toString()));
            }
            if (query._id) return c._id.toString() === query._id.toString();
            return false;
        });
        if (conv) {
            conv.populate = async function() { return this; };
        }
        return conv;
    }

    static async findById(id) {
        return MockConversation._collection.find(c => c._id.toString() === id.toString());
    }

    static async find(query) {
        let results = MockConversation._collection.filter(c => {
           if (query.participants) {
               if (!c.participants.map(id => id.toString()).includes(query.participants.toString())) return false;
           }
           if (query.type) {
               if (c.type !== query.type) return false;
           }
           return true;
        });
        results.populate = function() { return this; };
        results.sort = function() { return this; };
        return results;
    }

    static async findByIdAndUpdate(id, updates) {
        const conv = await this.findById(id);
        if (conv) Object.assign(conv, updates);
        return conv;
    }

    static reset() {
        this._collection = [];
    }
}

class MockMessage {
    static _collection = [];

    static async create(data) {
        const msg = {
            _id: new mongoose.Types.ObjectId(),
            ...data,
            reactions: [],
            _doc: { ...data },
            createdAt: new Date()
        };
        msg.toObject = () => ({ ...msg });
        msg.save = async function() { return this; };
        MockMessage._collection.push(msg);
        return msg;
    }

    static async findById(id) {
        return MockMessage._collection.find(m => m._id.toString() === id.toString());
    }

    static async find(query) {
        let results = MockMessage._collection.filter(m => m.conversationId.toString() === query.conversationId.toString());
        results.populate = function() { return this; };
        results.sort = function() { return this; };
        return results;
    }

    static async countDocuments(query) {
        return MockMessage._collection.filter(m => m.conversationId.toString() === query.conversationId.toString() && m.sender.toString() !== query.sender.$ne.toString()).length;
    }

    static reset() {
        this._collection = [];
    }
}

class MockPost {
    static _collection = [];

    static async create(data) {
        const post = {
            _id: new mongoose.Types.ObjectId(),
            ...data,
            likes: [],
            comments: [],
            toObject: () => ({ ...post }),
            save: async function() { return this; }
        };
        MockPost._collection.push(post);
        return post;
    }

    static async findById(id) {
        return MockPost._collection.find(p => p._id.toString() === id.toString());
    }

    static async find(query) {
        let results = MockPost._collection.filter(p => {
            if (query.author && query.author.$in) {
                return query.author.$in.includes(p.author.toString());
            }
            return true;
        });
        results.populate = function() { return this; };
        results.sort = function() { return this; };
        results.skip = function() { return this; };
        results.limit = function() { return this; };
        return results;
    }

    static async findByIdAndDelete(id) {
        MockPost._collection = MockPost._collection.filter(p => p._id.toString() !== id.toString());
    }

    static async countDocuments() { return MockPost._collection.length; }

    static reset() { this._collection = []; }
}

class MockStory {
    static _collection = [];

    static async create(data) {
        const story = {
            _id: new mongoose.Types.ObjectId(),
            ...data,
            toObject: () => ({ ...story }),
            save: async function() { return this; }
        };
        MockStory._collection.push(story);
        return story;
    }

    static async find(query) {
        let results = MockStory._collection.filter(s => {
            if (query.author && query.author.$in) {
                return query.author.$in.includes(s.author.toString());
            }
            return true;
        });
        results.populate = function() { return this; };
        results.sort = function() { return this; };
        return results;
    }

    static async findById(id) {
        return MockStory._collection.find(s => s._id.toString() === id.toString());
    }

    static async findByIdAndDelete(id) {
        MockStory._collection = MockStory._collection.filter(s => s._id.toString() !== id.toString());
    }

    static reset() { this._collection = []; }
}

class MockCommunity {
    static _collection = [];

    static async create(data) {
        const comm = {
            _id: new mongoose.Types.ObjectId(),
            ...data,
            toObject: () => ({ ...comm }),
            save: async function() { return this; }
        };
        MockCommunity._collection.push(comm);
        return comm;
    }

    static async find(query) {
        let results = MockCommunity._collection.filter(c => {
            if (query.name && query.name.$in) {
                return query.name.$in.includes(c.name);
            }
            return true;
        });
        return results;
    }

    static async findOne(query) {
        return MockCommunity._collection.find(c => c.name === query.name);
    }

    static async findById(id) {
        return MockCommunity._collection.find(c => c._id.toString() === id.toString());
    }

    static reset() { this._collection = []; }
}

class MockNexiaSession {
    static _collection = [];

    constructor(data) {
        Object.assign(this, data);
        if (!this._id) this._id = new mongoose.Types.ObjectId();
        this.messages = data.messages || [];
        this.save = async function() {
            const idx = MockNexiaSession._collection.findIndex(s => s._id.toString() === this._id.toString());
            if (idx >= 0) MockNexiaSession._collection[idx] = this;
            else MockNexiaSession._collection.push(this);
            return this;
        };
    }

    static async findOne(query) {
        return MockNexiaSession._collection.find(s => s._id.toString() === query._id.toString());
    }

    static async find(query) {
        let results = MockNexiaSession._collection.filter(s => s.userId === query.userId);
        results.sort = function() { return this; };
        results.select = function() { return this; };
        return results;
    }

    static async findOneAndUpdate(query, update) {
        const session = await this.findOne(query);
        if (session) {
            Object.assign(session, update);
            return session;
        }
        return null;
    }

    static reset() { this._collection = []; }
}

// ═══════════════════════════════════════════════════════════════
// MOCK UTILS & SERVICES
// ═══════════════════════════════════════════════════════════════

const mockNotification = {
    createNotification: jest.fn().mockResolvedValue(true)
};

const mockReputation = {
    addReputation: jest.fn().mockResolvedValue(true)
};

const mockCrypto = {
    encryptMessage: (text) => `enc_${text}`,
    decryptMessage: (text) => text ? text.replace('enc_', '') : ''
};

const mockMatchingService = {
    getSuggestedMatches: jest.fn().mockResolvedValue([])
};

const mockNexiaUtils = {
    findMockAnswer: jest.fn().mockReturnValue({ answer: 'Mock Nexia response' }),
    getGenericFallback: jest.fn().mockReturnValue('Generic fallback response')
};

// ═══════════════════════════════════════════════════════════════
// REWIRE CONTROLLERS WITH MOCKS
// ═══════════════════════════════════════════════════════════════

jest.mock('../backend/models/User', () => MockUser);
jest.mock('../backend/models/Conversation', () => MockConversation);
jest.mock('../backend/models/Message', () => MockMessage);
jest.mock('../backend/models/Post', () => MockPost);
jest.mock('../backend/models/Story', () => MockStory);
jest.mock('../backend/models/Community', () => MockCommunity);
jest.mock('../backend/models/NexiaSession', () => MockNexiaSession);
jest.mock('../backend/utils/notification', () => mockNotification);
jest.mock('../backend/utils/reputation', () => mockReputation);
jest.mock('../backend/utils/crypto', () => mockCrypto);
jest.mock('../backend/services/soulsyncMatching.service', () => mockMatchingService);
jest.mock('../backend/utils/nexia.mocks', () => mockNexiaUtils);

// ═══════════════════════════════════════════════════════════════
// ROUTER SETUP
// ═══════════════════════════════════════════════════════════════

const soulsyncController = require('../backend/controllers/soulsync.controller');
const nexiaController = require('../backend/controllers/nexia.controller');

const createMockRouter = () => {
    const router = express.Router();
    const mockAuth = (req, res, next) => {
        const authHeader = req.headers.authorization;
        if (authHeader) {
            const jwt = require('jsonwebtoken');
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, 'test_secret_key_for_testing_only');
            req.user = { id: decoded.id, _id: decoded.id, firstName: 'Test' };
            next();
        } else {
            res.status(401).json({ success: false });
        }
    };

    // Profiles
    router.get('/profile/me', mockAuth, soulsyncController.getProfile);
    router.patch('/profile', mockAuth, soulsyncController.updateProfile);
    
    // Swipe
    router.post('/swipe', mockAuth, soulsyncController.swipeProfile);
    router.get('/connections', mockAuth, soulsyncController.getConnections);
    
    // Chat
    router.get('/conversations', mockAuth, soulsyncController.getConversations);
    router.post('/conversations/message', mockAuth, soulsyncController.sendMessage);
    router.post('/messages/:messageId/reactions', mockAuth, soulsyncController.addReaction);
    router.post('/upload/media', mockAuth, soulsyncController.uploadMedia);

    // Posts & Stories
    router.post('/posts', mockAuth, soulsyncController.createPost);
    router.get('/posts', mockAuth, soulsyncController.getPosts);
    router.post('/posts/:id/like', mockAuth, soulsyncController.toggleLikePost);
    router.post('/stories', mockAuth, soulsyncController.createStory);
    router.get('/stories', mockAuth, soulsyncController.getStories);

    // Groups & Communities
    router.post('/groups', mockAuth, soulsyncController.createGroup);
    router.post('/communities', mockAuth, soulsyncController.createCommunity);
    router.post('/communities/:communityId/join', mockAuth, soulsyncController.joinCommunity);

    // Nexia AI
    router.post('/nexia/chat', mockAuth, nexiaController.chat);
    router.get('/nexia/sessions', mockAuth, nexiaController.getSessions);

    return router;
};

const createTestApp = () => {
    const app = express();
    app.use(express.json());
    app.use('/api/soulsync', createMockRouter());
    return app;
};

// ═══════════════════════════════════════════════════════════════
// TEST SUITE
// ═══════════════════════════════════════════════════════════════

describe('Comprehensive SoulSync Backend Tests', () => {
    let app, token, userId;

    beforeAll(async () => {
        app = createTestApp();
        userId = new mongoose.Types.ObjectId().toString();
        token = generateMockToken(userId);
    });

    afterEach(async () => {
        MockUser.reset();
        MockConversation.reset();
        MockMessage.reset();
        MockPost.reset();
        MockStory.reset();
        MockCommunity.reset();
        MockNexiaSession.reset();
        jest.clearAllMocks();
    });

    describe('1. Profile & Settings', () => {
        test('GET /profile/me - should return user profile', async () => {
            await MockUser.create({ _id: userId, firstName: 'Test', lastName: 'User' });
            const res = await request(app).get('/api/soulsync/profile/me').set('Authorization', `Bearer ${token}`).expect(200);
            expect(res.body.success).toBe(true);
            expect(res.body.profile.firstName).toBe('Test');
        });

        test('PATCH /profile - should update user profile', async () => {
            await MockUser.create({ _id: userId, firstName: 'Old' });
            const res = await request(app).patch('/api/soulsync/profile').set('Authorization', `Bearer ${token}`).send({ firstName: 'New' }).expect(200);
            expect(res.body.profile.firstName).toBe('New');
        });
    });

    describe('2. Swipe & Connect', () => {
        test('POST /swipe (match) - should trigger notifications and matches', async () => {
            const targetId = new mongoose.Types.ObjectId().toString();
            await MockUser.create({ _id: userId, firstName: 'Me', connections: [] });
            await MockUser.create({ _id: targetId, firstName: 'Them', swipes: [{ targetUserId: userId, action: 'like' }], connections: [] });

            const res = await request(app).post('/api/soulsync/swipe').set('Authorization', `Bearer ${token}`).send({ targetUserId: targetId, action: 'like' }).expect(200);
            expect(res.body.isMatch).toBe(true);
            expect(mockNotification.createNotification).toHaveBeenCalledTimes(2); // One for each user
        });
    });

    describe('3. Feed & Stories', () => {
        test('POST /posts - should create a post and award reputation', async () => {
            await MockUser.create({ _id: userId });
            const res = await request(app).post('/api/soulsync/posts').set('Authorization', `Bearer ${token}`).send({ text: 'Hello World' }).expect(201);
            expect(res.body.post.text).toBe('Hello World');
            expect(mockReputation.addReputation).toHaveBeenCalledWith(userId, 15, expect.any(String), 'Soul-Sync');
        });

        test('POST /posts/:id/like - should toggle like and notify author', async () => {
            const authorId = new mongoose.Types.ObjectId().toString();
            const post = await MockPost.create({ author: authorId, text: 'Post' });
            await MockUser.create({ _id: userId, firstName: 'Liker' });

            const res = await request(app).post(`/api/soulsync/posts/${post._id}/like`).set('Authorization', `Bearer ${token}`).expect(200);
            expect(res.body.isLiked).toBe(true);
            expect(mockNotification.createNotification).toHaveBeenCalled();
        });

        test('POST /stories - should create a story', async () => {
            await MockUser.create({ _id: userId });
            const res = await request(app).post('/api/soulsync/stories').set('Authorization', `Bearer ${token}`).send({ mediaUrl: 'test.jpg', mediaType: 'image' }).expect(201);
            expect(res.body.story.media.url).toBe('test.jpg');
        });
        test('POST /conversations/message - should handle story replies', async () => {
        const user2Id = new mongoose.Types.ObjectId().toString();
        const story = await MockStory.create({
            author: user2Id,
            media: { url: 'story.jpg', type: 'image' },
            caption: 'My Story'
        });

        const res = await request(app)
            .post('/api/soulsync/conversations/message')
            .set('Authorization', `Bearer ${token}`)
            .send({
                receiverId: user2Id,
                content: 'Nice story!',
                type: 'text',
                storyReply: {
                    storyId: story._id,
                    mediaUrl: story.media.url,
                    mediaType: story.media.type,
                    caption: story.caption
                }
            });

        expect(res.status).toBe(201);
        expect(res.body.message.storyReply).toBeDefined();
        expect(res.body.message.storyReply.caption).toBe('My Story');
        expect(res.body.message.storyReply.mediaUrl).toBe('story.jpg');
    });
});

    describe('4. Groups & Communities', () => {
        test('POST /groups - should create a group with participants', async () => {
            const p2 = new mongoose.Types.ObjectId().toString();
            await MockUser.create({ _id: userId });
            const res = await request(app).post('/api/soulsync/groups').set('Authorization', `Bearer ${token}`).send({ name: 'Study Group', participantIds: [p2] }).expect(201);
            expect(res.body.conversation.name).toBe('Study Group');
            expect(res.body.conversation.type).toBe('group');
        });

        test('POST /communities/:id/join - should allow joining a community', async () => {
            const conv = await MockConversation.create({ name: 'Tech', type: 'community', participants: [] });
            const comm = await MockCommunity.create({ name: 'Tech', description: 'Tech community', conversationId: conv._id });
            await MockUser.create({ _id: userId });

            const res = await request(app).post(`/api/soulsync/communities/${comm._id}/join`).set('Authorization', `Bearer ${token}`).expect(200);
            expect(res.body.message).toContain('Joined');
        });
    });

    describe('5. Chat & Messaging', () => {
        test('POST /conversations/message - should send and encrypt message', async () => {
            const recId = new mongoose.Types.ObjectId().toString();
            await MockUser.create({ _id: userId });
            const res = await request(app).post('/api/soulsync/conversations/message').set('Authorization', `Bearer ${token}`).send({ receiverId: recId, content: 'Hi' }).expect(201);
            expect(res.body.message.content).toBe('Hi'); // Controller decrypts for return
        });

        test('POST /messages/:id/reactions - should add a reaction', async () => {
            const msg = await MockMessage.create({ conversationId: new mongoose.Types.ObjectId(), sender: userId });
            const res = await request(app).post(`/api/soulsync/messages/${msg._id}/reactions`).set('Authorization', `Bearer ${token}`).send({ emoji: '🔥' }).expect(200);
            expect(res.body.message).toBe('Reaction added');
        });
    });

    describe('6. Nexia AI', () => {
        test('POST /nexia/chat - should return an AI reply (mocked)', async () => {
            const res = await request(app).post('/api/soulsync/nexia/chat').set('Authorization', `Bearer ${token}`).send({ messages: [{ role: 'user', content: 'Help' }] }).expect(200);
            expect(res.body.reply).toBe('Mock Nexia response');
            expect(res.body.mock).toBe(true);
        });
    });
});
