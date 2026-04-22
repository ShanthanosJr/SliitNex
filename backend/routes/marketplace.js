const express = require('express');
const router = express.Router();
const Listing = require('../models/Listing');
const { protect } = require('../middleware/auth');

// @desc    Get all active listings
// @route   GET /api/marketplace/listings
// @access  Public
router.get('/listings', async (req, res) => {
    try {
        const listings = await Listing.find({ status: 'available' }).populate('seller', 'name reputationScore');
        res.json({ success: true, listings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Create a listing
// @route   POST /api/marketplace/listings
// @access  Private
router.post('/listings', protect, async (req, res) => {
    try {
        const { title, description, price, trustScoreRequired } = req.body;
        const listing = await Listing.create({
            seller: req.user._id,
            title,
            description,
            price,
            trustScoreRequired: trustScoreRequired || 0
        });
        // In full implementation, handle image upload with multer here
        res.status(201).json({ success: true, listing });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
