const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'your_jwt_secret_key_here', {
        expiresIn: '30d',
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        const {
            sliitId, firstName, lastName, email, phone, year, semester,
            gender, age, password, interests, hobbies, funActivities,
            relationshipGoals, bio, profilePicture, themePrefs
        } = req.body;

        const userExists = await User.findOne({ $or: [{ sliitId }, { email }] });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User already exists with this SLIIT ID or Email' });
        }

        const user = await User.create({
            sliitId,
            firstName,
            lastName,
            email,
            phone,
            year,
            semester,
            gender,
            age,
            password,
            interests,
            hobbies,
            funActivities,
            relationshipGoals,
            bio,
            profilePicture,
            themePrefs // Overwritten by themeGenMiddleware if interests exist
        });

        if (user) {
            res.status(201).json({
                success: true,
                user: {
                    _id: user._id,
                    sliitId: user.sliitId,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    interests: user.interests,
                    themePrefs: user.themePrefs,
                    reputationScore: user.reputationScore
                },
                token: generateToken(user._id)
            });
        } else {
            res.status(400).json({ success: false, message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { sliitId, email, password } = req.body;

        // Find user by sliitId OR email, and explicitly select password to verify
        const query = sliitId ? { sliitId } : { email };
        const user = await User.findOne(query).select('+password');

        if (user && (await user.matchPassword(password))) {
            res.json({
                success: true,
                user: {
                    _id: user._id,
                    sliitId: user.sliitId,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                    interests: user.interests,
                    themePrefs: user.themePrefs,
                    reputationScore: user.reputationScore
                },
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ success: false, message: 'Invalid SLIIT ID or password' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
    const user = await User.findById(req.user._id);
    if (user) {
        res.json({ success: true, user });
    } else {
        res.status(404).json({ success: false, message: 'User not found' });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile
};
