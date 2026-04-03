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
            username, sliitId, firstName, lastName, email, phone, year, semester,
            gender, age, password, interests, hobbies, funActivities,
            relationshipGoals, bio, profilePicture, themePrefs
        } = req.body;

        // Validation
        if (!username || !sliitId || !firstName || !lastName || !email || !password) {
            return res.status(400).json({ success: false, message: 'Required fields: Username, SLIIT ID, First Name, Last Name, Email, Password' });
        }

        if (!/^IT2[0-9]{7}$/.test(sliitId) && !/^SLIIT\/202[0-9]\/[0-9]{3}$/.test(sliitId)) {
            return res.status(400).json({ success: false, message: 'Invalid SLIIT ID format' });
        }

        if (!/^[a-zA-Z0-9._%+-]+@(my\.)?sliit\.lk$/.test(email)) {
            return res.status(400).json({ success: false, message: 'Invalid SLIIT email format' });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        if (age < 18 || age > 100) {
            return res.status(400).json({ success: false, message: 'You must be at least 18 years old to join SoulSync' });
        }

        if (!['Male', 'Female', 'Other', 'Prefer not to say'].includes(gender)) {
            return res.status(400).json({ success: false, message: 'Invalid gender selection' });
        }

        if (year < 1 || year > 4) {
            return res.status(400).json({ success: false, message: 'Year must be between 1 and 4' });
        }

        if (semester < 1 || semester > 2) {
            return res.status(400).json({ success: false, message: 'Semester must be 1 or 2' });
        }

        if (bio && bio.length > 500) {
            return res.status(400).json({ success: false, message: 'Bio must be less than 500 characters' });
        }

        const userExists = await User.findOne({ $or: [{ username }, { sliitId }, { email }] });
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User already exists with this Username, SLIIT ID or Email' });
        }

        // Handle profile pictures
        let profilePictures = [];
        if (req.files && req.files.length > 0) {
            profilePictures = req.files.map(file => `/uploads/${file.filename}`);
        } else if (profilePicture) {
            // Handle base64 or URL
            profilePictures = [profilePicture];
        }

        const user = await User.create({
            username,
            sliitId,
            firstName,
            lastName,
            email,
            phone,
            year: parseInt(year),
            semester: parseInt(semester),
            gender,
            age: parseInt(age),
            password,
            interests,
            hobbies,
            funActivities,
            relationshipGoals,
            bio,
            profilePicture: profilePictures[0] || '', // Keep backward compatibility
            profilePictures,
            themePrefs, // Overwritten by themeGenMiddleware if interests exist
            reputationScore: 100 // Starting score
        });

        if (user) {
            // Import notification utility (it's better to do this at top, but for minor change let's require here)
            const { createNotification } = require('../utils/notification');
            await createNotification(
                user._id,
                "Welcome to SLIITNEX! 🎓",
                `Hi ${firstName}, we're glad you're here. Your journey to a smarter campus life starts now. Check out Soul-Sync to find your first match!`,
                'General'
            );

            const userObj = user.toObject();
            delete userObj.password;

            res.status(201).json({
                success: true,
                user: userObj,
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
        const { identity, password } = req.body;
        
        if (!identity || !password) {
            return res.status(400).json({ success: false, message: 'Identity and password are required' });
        }

        // Find user by username OR sliitId OR email
        const user = await User.findOne({
            $or: [
                { username: identity },
                { sliitId: identity.toUpperCase() },
                { email: identity.toLowerCase() }
            ]
        }).select('+password');

        if (user && (await user.matchPassword(password))) {
            const userObj = user.toObject();
            delete userObj.password;

            res.json({
                success: true,
                user: userObj,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials. Please check your username/ID and password.' });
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

// @desc    Get all users (for testing purposes)
// @route   GET /api/auth/users
// @access  Public (for testing)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json({ success: true, users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    getAllUsers
};
