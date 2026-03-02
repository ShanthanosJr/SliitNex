const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// @desc    Find matches based on interests stub
// @route   GET /api/soulsync/explore
// @access  Private
router.get('/explore', protect, async (req, res) => {
    try {
        // Basic recommendation stub: Find users with matching interests
        const currentUser = await User.findById(req.user._id);
        const potentialMatches = await User.find({
            _id: { $ne: currentUser._id },
            interests: { $in: currentUser.interests }
        }).select('name interests themePrefs');

        res.json({ success: true, potentialMatches });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
