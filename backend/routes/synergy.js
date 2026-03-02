const express = require('express');
const router = express.Router();
const Skill = require('../models/Skill');
const Bounty = require('../models/Bounty');
const { protect } = require('../middleware/auth');

// @desc    Get all open bounties
// @route   GET /api/synergy/bounties
// @access  Public
router.get('/bounties', async (req, res) => {
    try {
        const bounties = await Bounty.find({ status: 'open' }).populate('poster', 'name');
        res.json({ success: true, bounties });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Post a bounty
// @route   POST /api/synergy/bounties
// @access  Private
router.post('/bounties', protect, async (req, res) => {
    try {
        const { title, description, requiredSkills, rewardPoints } = req.body;
        const bounty = await Bounty.create({
            poster: req.user._id,
            title,
            description,
            requiredSkills,
            rewardPoints
        });
        res.status(201).json({ success: true, bounty });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
