const User = require('../models/User');
const AdminStaff = require('../models/AdminStaff');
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

        const adminStaffUsernameExists = await AdminStaff.findOne({ username: username.toLowerCase() });
        if (adminStaffUsernameExists) {
            return res.status(400).json({ success: false, message: 'Username is reserved. Please choose another username.' });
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
        const { identity, password, isAdminStaffLogin = false } = req.body;
        
        if (!identity || !password) {
            return res.status(400).json({ success: false, message: 'Identity and password are required' });
        }

        if (isAdminStaffLogin) {
            const adminStaff = await AdminStaff.findOne({
                username: identity.toLowerCase()
            }).select('+password');

            if (adminStaff && (await adminStaff.matchPassword(password))) {
                const account = {
                    _id: adminStaff._id,
                    username: adminStaff.username,
                    firstName: adminStaff.firstName,
                    lastName: adminStaff.lastName,
                    role: adminStaff.role,
                    department: adminStaff.department || null
                };

                return res.json({
                    success: true,
                    user: account,
                    token: generateToken(adminStaff._id)
                });
            }

            return res.status(401).json({ success: false, message: 'Invalid admin/staff credentials.' });
        }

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

            return res.json({
                success: true,
                user: userObj,
                token: generateToken(user._id)
            });
        }

        return res.status(401).json({ success: false, message: 'Invalid credentials. Please check your username/ID and password.' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
    if (req.user?.accountType === 'staff') {
        return res.json({ success: true, user: req.user });
    }

    const user = await User.findById(req.user._id);
    if (user) {
        res.json({ success: true, user });
    } else {
        res.status(404).json({ success: false, message: 'User not found' });
    }
};

// @desc    Send verification email
// @route   POST /api/auth/send-verification
// @access  Private
const sendVerificationEmail = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        if (user.isVerified) {
            return res.status(400).json({ success: false, message: 'User is already verified' });
        }

        // Generate a 6-digit code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

        user.emailVerificationCode = verificationCode;
        // Expires in 15 minutes
        user.emailVerificationCodeExpires = Date.now() + 15 * 60 * 1000;
        await user.save();

        let nodemailer;
        try {
            nodemailer = require('nodemailer');
        } catch (e) {
            console.log('Nodemailer not installed. Code is:', verificationCode);
            return res.status(200).json({ success: true, message: 'Verification code sent (mock mode)', code: verificationCode });
        }

        // Generate test SMTP service account from ethereal.email
        const testAccount = await nodemailer.createTestAccount();

        // create reusable transporter object using the default SMTP transport
        const transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: testAccount.user, // generated ethereal user
                pass: testAccount.pass, // generated ethereal password
            },
        });

        const info = await transporter.sendMail({
            from: '"SLIITNEX Verification System" <no-reply@sliitnex.com>',
            to: user.email,
            subject: "Your SLIITNEX Verification Code",
            text: `Your verification code is: ${verificationCode}`,
            html: `<b>Your verification code is:</b> <h2>${verificationCode}</h2><br />This code expires in 15 minutes.`,
        });

        console.log("Message sent: %s", info.messageId);
        // Preview only available when sending through an Ethereal account
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));

        // Let the developer know the code from backend console while building
        console.log("==> Verification Code generated for " + user.email + ": " + verificationCode);

        res.status(200).json({ success: true, message: 'Verification email sent via Ethereal. Check terminal.' });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Verify email with code
// @route   POST /api/auth/verify-email
// @access  Private
const verifyEmail = async (req, res) => {
    try {
        const { code } = req.body;
        if (!code) {
            return res.status(400).json({ success: false, message: 'Verification code is required' });
        }

        // We need to retrieve the user along with the hidden emailVerificationCode fields
        const user = await User.findById(req.user._id).select('+emailVerificationCode +emailVerificationCodeExpires');
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        if (user.isVerified) {
            return res.status(400).json({ success: false, message: 'User is already verified' });
        }

        if (user.emailVerificationCode !== code.toString()) {
            return res.status(400).json({ success: false, message: 'Invalid verification code' });
        }

        if (user.emailVerificationCodeExpires < Date.now()) {
            return res.status(400).json({ success: false, message: 'Verification code has expired. Please request a new one.' });
        }

        // Success - Set user as verified
        user.isVerified = true;
        user.emailVerificationCode = undefined;
        user.emailVerificationCodeExpires = undefined;
        await user.save();

        // Return updated user omitting password
        const updatedUser = await User.findById(req.user._id);

        res.status(200).json({ 
            success: true, 
            message: 'Email verified successfully',
            user: updatedUser
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    sendVerificationEmail,
    verifyEmail
};
