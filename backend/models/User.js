const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const themePrefferenceSchema = new mongoose.Schema({
    mode: { type: String, enum: ['light', 'dark', 'cyberpunk', 'nature', 'minimalist'], default: 'dark' },
    primaryColor: { type: String, default: '#3b82f6' }
}, { _id: false });

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3
    },
    sliitId: {
        type: String,
        required: true,
        unique: true,
        match: [/^(IT\d{8}|SLIIT\/202\d\/\d{3})$/i, 'Please use a valid SLIIT ID (e.g., IT21000000 or SLIIT/2026/001)']
    },
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        match: [/^[a-zA-Z0-9._%+-]+@(my\.)?sliit\.lk$/, 'Please use a valid SLIIT email']
    },
    phone: {
        type: String,
        required: false
    },
    year: {
        type: Number,
        enum: [1, 2, 3, 4],
        required: true
    },
    semester: {
        type: Number,
        enum: [1, 2],
        required: true
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
        required: true
    },
    age: {
        type: Number,
        required: true,
        min: 16,
        max: 100
    },
    password: {
        type: String,
        required: true,
        minlength: 6,
        select: false
    },
    interests: {
        type: [String],
        default: []
    },
    hobbies: {
        type: [String],
        default: []
    },
    funActivities: {
        type: [String],
        default: []
    },
    relationshipGoals: {
        type: String,
        enum: ['friends', 'study partner', 'relationship', 'networking', ''],
        default: ''
    },
    bio: {
        type: String,
        maxlength: 500,
        default: ''
    },
    profilePicture: {
        type: String,
        default: ''
    },
    profilePictures: [{
        type: String,
        default: ''
    }],
    isIncognito: {
        type: Boolean,
        default: false
    },
    incognitoAlias: {
        type: String,
        default: ''
    },
    incognitoAvatar: {
        type: String,
        default: '🕵️'
    },
    vibeTags: {
        type: [String],
        default: []
    },
    savedProfiles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    swipes: [
        {
            targetUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            action: { type: String, enum: ['like', 'pass', 'superlike'] },
            createdAt: { type: Date, default: Date.now },
            isSecondChanceEligible: { type: Boolean, default: true }
        }
    ],
    connections: [
        {
            userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            status: { type: String, enum: ['pending', 'accepted', 'blocked'] },
            createdAt: { type: Date, default: Date.now }
        }
    ],
    trustScore: {
        type: Number,
        default: 50,
        min: 0
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    emailVerificationCode: {
        type: String,
        select: false
    },
    emailVerificationCodeExpires: {
        type: Date,
        select: false
    },
    themePrefs: {
        type: themePrefferenceSchema,
        default: () => ({})
    },
    reputationScore: {
        type: Number,
        default: 100
    },
    lastReadTimes: [
        {
            conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation' },
            timestamp: { type: Date, default: Date.now }
        }
    ],
    favoriteGenres: { type: [String], default: [] },
    favoriteArtists: { type: [String], default: [] },
    favoriteTracks: [
        {
            title: String,
            artist: String,
            url: String
        }
    ],
    musicProfileUrl: { type: String, default: '' },
    role: {
        type: String,
        enum: ['user', 'staff', 'admin', 'management'],
        default: 'user'
    }
}, { timestamps: true });

UserSchema.pre('save', async function() {
    // 1. Handle Password hashing
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }

    // 2. Handle Verification Boost (Plan: Trust Score jump to 80 on verification)
    if (this.isModified('isVerified') && this.isVerified === true) {
        if (this.trustScore < 80) {
            this.trustScore = 80;
        }
    }
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Database indexes for performance
UserSchema.index({ year: 1, semester: 1 });
UserSchema.index({ relationshipGoals: 1 });
UserSchema.index({ interests: 1 });
UserSchema.index({ hobbies: 1 });
UserSchema.index({ vibeTags: 1 });
UserSchema.index({ trustScore: -1 });
UserSchema.index({ firstName: 1, lastName: 1 });
UserSchema.index({ incognitoAlias: 1 });
UserSchema.index({ 'connections.userId': 1 });
UserSchema.index({ 'swipes.targetUserId': 1 });
UserSchema.index({ savedProfiles: 1 });
UserSchema.index({ favoriteGenres: 1 });
UserSchema.index({ favoriteArtists: 1 });

module.exports = mongoose.model('User', UserSchema);
