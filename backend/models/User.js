const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const themePrefferenceSchema = new mongoose.Schema({
    mode: { type: String, enum: ['light', 'dark', 'cyberpunk', 'nature', 'minimalist'], default: 'dark' },
    primaryColor: { type: String, default: '#3b82f6' }
}, { _id: false });

const UserSchema = new mongoose.Schema({
    sliitId: {
        type: String,
        required: true,
        unique: true,
        match: [/^IT\d{8}$/i, 'Please use a valid SLIIT ID (e.g., IT21000000)']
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
        type: String,
        default: ''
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
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    themePrefs: {
        type: themePrefferenceSchema,
        default: () => ({})
    },
    reputationScore: {
        type: Number,
        default: 100
    }
}, { timestamps: true });

UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
