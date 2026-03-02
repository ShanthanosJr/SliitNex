const express = require('express');
const router = express.Router();
const Inventory = require('../models/Inventory');
const { protect } = require('../middleware/auth');

// @desc    Get all inventory items
// @route   GET /api/unimart/inventory
// @access  Public
router.get('/inventory', async (req, res) => {
    try {
        const items = await Inventory.find({});
        res.json({ success: true, items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Reserve an item (10min lock)
// @route   POST /api/unimart/inventory/:id/reserve
// @access  Private
router.post('/inventory/:id/reserve', protect, async (req, res) => {
    try {
        const item = await Inventory.findById(req.params.id);
        if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
        if (item.stock < 1) return res.status(400).json({ success: false, message: 'Out of stock' });
        if (item.lockedUntil && item.lockedUntil > Date.now() && item.lockedBy.toString() !== req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'Item currently reserved by another user' });
        }

        item.lockedBy = req.user._id;
        item.lockedUntil = new Date(Date.now() + 10 * 60000); // 10 minutes lock
        await item.save();

        // Fire Socket.io event if needed
        // req.io.emit('inventory_locked', { itemId: item._id });

        res.json({ success: true, message: 'Item reserved for 10 minutes', item });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
