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
        match: [/^SLIIT\/202[0-9]\/[0-9]{3}$/, 'Please use a valid SLIIT ID (e.g., SLIIT/202X/XXX)']
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        match: [/^[a-zA-Z0-9._%+-]+@sliit\.lk$/, 'Please use a valid SLIIT email']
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
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
