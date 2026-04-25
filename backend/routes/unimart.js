const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Inventory = require('../models/Inventory');
const UniMartBooking = require('../models/UniMartBooking');
const PrintRequest = require('../models/PrintRequest');
const Review = require('../models/Review');
const UniMartComplaint = require('../models/UniMartComplaint');
const { protect } = require('../middleware/auth');
const { checkRole } = require('../middleware/roleCheck');

// ─── Multer Setup for Print Uploads ───
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedMimes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and DOC files are allowed'));
    }
};

const upload = multer({ storage, fileFilter });
const STAFF_ROLES = ['staff', 'admin', 'management'];
const ALLOWED_CATEGORIES = ['food', 'stationery'];
const STAFF_DEPARTMENT_CATEGORY_MAP = {
    canteen: 'food',
    stationery: 'stationery'
};

const getScopedCategoryForStaff = (user) => {
    if (user?.role !== 'staff') return null;
    return STAFF_DEPARTMENT_CATEGORY_MAP[user.department] || 'food';
};

const ensureStaffItemAccess = (user, itemCategory) => {
    const scopedCategory = getScopedCategoryForStaff(user);
    if (!scopedCategory) return true;
    return scopedCategory === itemCategory;
};

const normalizeObjectId = (value) => (value ? value.toString() : null);

const bookingHasItem = (booking, itemId) => {
    if (!booking || !itemId) return false;
    const normalizedItemId = normalizeObjectId(itemId);

    if (!booking.isCartOrder) {
        return normalizeObjectId(booking.itemId) === normalizedItemId;
    }

    return Array.isArray(booking.items)
        && booking.items.some((cartItem) => normalizeObjectId(cartItem.itemId) === normalizedItemId);
};

// ───────────────────────────────────────
// 📦 INVENTORY ENDPOINTS
// ───────────────────────────────────────

// @desc    Get all food items
// @route   GET /api/unimart/food
// @access  Public
router.get('/food', async (req, res) => {
    try {
        const items = await Inventory.find({ category: 'food', isAvailable: { $ne: false } });
        res.json({ success: true, items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get all stationery items
// @route   GET /api/unimart/stationery
// @access  Public
router.get('/stationery', async (req, res) => {
    try {
        const items = await Inventory.find({ category: 'stationery', isAvailable: { $ne: false } });
        res.json({ success: true, items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get all inventory items
// @route   GET /api/unimart/inventory
// @access  Public
router.get('/inventory', async (req, res) => {
    try {
        const items = await Inventory.find({ isAvailable: { $ne: false } });
        res.json({ success: true, items });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Add a new food item
// @route   POST /api/unimart/food
// @access  Private - Staff/Admin/Management only
router.post('/food', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { name, description, price, stock, image, isAvailable } = req.body;

        if (!name || price === undefined || stock === undefined) {
            return res.status(400).json({ 
                success: false, 
                message: 'name, price, and stock are required' 
            });
        }

        const item = await Inventory.create({
            name,
            description: description || '',
            price,
            stock,
            isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
            category: 'food',
            image: image || null
        });

        res.status(201).json({ 
            success: true, 
            message: 'Food item added successfully',
            item 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Add a new stationery item
// @route   POST /api/unimart/stationery
// @access  Private - Staff/Admin/Management only
router.post('/stationery', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { name, description, price, stock, image, isAvailable } = req.body;

        if (!name || price === undefined || stock === undefined) {
            return res.status(400).json({ 
                success: false, 
                message: 'name, price, and stock are required' 
            });
        }

        const item = await Inventory.create({
            name,
            description: description || '',
            price,
            stock,
            isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
            category: 'stationery',
            image: image || null
        });

        res.status(201).json({ 
            success: true, 
            message: 'Stationery item added successfully',
            item 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Add item to generic inventory endpoint
// @route   POST /api/unimart/inventory
// @access  Private - Staff/Admin/Management only
router.post('/inventory', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { name, description, price, stock, category, image, isAvailable } = req.body;

        if (!name || !category || price === undefined || stock === undefined) {
            return res.status(400).json({ 
                success: false, 
                message: 'name, category, price, and stock are required' 
            });
        }

        if (!ALLOWED_CATEGORIES.includes(category)) {
            return res.status(400).json({ 
                success: false, 
                message: 'category must be "food" or "stationery"' 
            });
        }

        const item = await Inventory.create({
            name,
            description: description || '',
            price,
            stock,
            category,
            isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
            image: image || null
        });

        res.status(201).json({ 
            success: true, 
            message: 'Item added successfully',
            item 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Staff dashboard inventory view
// @route   GET /api/unimart/staff/inventory
// @access  Private - Staff/Admin/Management only
router.get('/staff/inventory', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { category, availability } = req.query;
        const scopedCategory = getScopedCategoryForStaff(req.user);
        const filter = {};

        if (scopedCategory) {
            filter.category = scopedCategory;
        }

        if (!scopedCategory && category && ALLOWED_CATEGORIES.includes(category)) {
            filter.category = category;
        }

        if (availability === 'available') {
            filter.isAvailable = true;
        }
        if (availability === 'unavailable') {
            filter.isAvailable = false;
        }

        const summaryScope = scopedCategory ? { category: scopedCategory } : {};

        const [items, totalItems, availableItems, unavailableItems, lowStockItems] = await Promise.all([
            Inventory.find(filter).sort({ createdAt: -1 }),
            Inventory.countDocuments(summaryScope),
            Inventory.countDocuments({ ...summaryScope, isAvailable: true }),
            Inventory.countDocuments({ ...summaryScope, isAvailable: false }),
            Inventory.countDocuments({ ...summaryScope, stock: { $lte: 5 }, isAvailable: { $ne: false } })
        ]);

        res.json({
            success: true,
            items,
            summary: {
                totalItems,
                availableItems,
                unavailableItems,
                lowStockItems
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Staff adds inventory item
// @route   POST /api/unimart/staff/inventory
// @access  Private - Staff/Admin/Management only
router.post('/staff/inventory', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { name, description, price, stock, category, image, isAvailable } = req.body;
        const scopedCategory = getScopedCategoryForStaff(req.user);
        const finalCategory = scopedCategory || category;

        if (!name || !finalCategory || price === undefined || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: 'name, category, price, and stock are required'
            });
        }

        if (!ALLOWED_CATEGORIES.includes(finalCategory)) {
            return res.status(400).json({
                success: false,
                message: 'category must be "food" or "stationery"'
            });
        }

        const item = await Inventory.create({
            name,
            description: description || '',
            price,
            stock,
            category: finalCategory,
            image: image || null,
            isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true
        });

        res.status(201).json({ success: true, message: 'Item created successfully', item });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Staff updates inventory item details
// @route   PUT /api/unimart/staff/inventory/:itemId
// @access  Private - Staff/Admin/Management only
router.put('/staff/inventory/:itemId', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { name, description, price, stock, category, image, isAvailable } = req.body;
        const existingItem = await Inventory.findById(req.params.itemId);

        if (!existingItem) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        if (!ensureStaffItemAccess(req.user, existingItem.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to update this category item' });
        }

        const scopedCategory = getScopedCategoryForStaff(req.user);

        const update = {};
        if (name !== undefined) update.name = name;
        if (description !== undefined) update.description = description;
        if (price !== undefined) update.price = price;
        if (stock !== undefined) update.stock = stock;
        if (image !== undefined) update.image = image;
        if (isAvailable !== undefined) update.isAvailable = Boolean(isAvailable);

        if (category !== undefined) {
            if (!ALLOWED_CATEGORIES.includes(category)) {
                return res.status(400).json({ success: false, message: 'Invalid category value' });
            }

            if (scopedCategory && category !== scopedCategory) {
                return res.status(403).json({ success: false, message: 'Not allowed to move item to this category' });
            }

            update.category = category;
        } else if (scopedCategory) {
            update.category = scopedCategory;
        }

        const item = await Inventory.findByIdAndUpdate(
            req.params.itemId,
            update,
            { new: true, runValidators: true }
        );

        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        res.json({ success: true, message: 'Item updated successfully', item });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Staff toggles item availability
// @route   PATCH /api/unimart/staff/inventory/:itemId/availability
// @access  Private - Staff/Admin/Management only
router.patch('/staff/inventory/:itemId/availability', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { isAvailable } = req.body;

        if (typeof isAvailable !== 'boolean') {
            return res.status(400).json({ success: false, message: 'isAvailable must be true or false' });
        }

        const existingItem = await Inventory.findById(req.params.itemId);

        if (!existingItem) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        if (!ensureStaffItemAccess(req.user, existingItem.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to update this category item' });
        }

        const item = await Inventory.findByIdAndUpdate(req.params.itemId, { isAvailable }, { new: true, runValidators: true });

        res.json({ success: true, message: 'Availability updated successfully', item });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Staff updates stock count
// @route   PATCH /api/unimart/staff/inventory/:itemId/stock
// @access  Private - Staff/Admin/Management only
router.patch('/staff/inventory/:itemId/stock', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { stock } = req.body;

        if (!Number.isInteger(stock) || stock < 0) {
            return res.status(400).json({ success: false, message: 'stock must be a non-negative integer' });
        }

        const existingItem = await Inventory.findById(req.params.itemId);

        if (!existingItem) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        if (!ensureStaffItemAccess(req.user, existingItem.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to update this category item' });
        }

        const item = await Inventory.findByIdAndUpdate(req.params.itemId, { stock }, { new: true, runValidators: true });

        res.json({ success: true, message: 'Stock updated successfully', item });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Staff deletes an inventory item
// @route   DELETE /api/unimart/staff/inventory/:itemId
// @access  Private - Staff/Admin/Management only
router.delete('/staff/inventory/:itemId', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const existingItem = await Inventory.findById(req.params.itemId);

        if (!existingItem) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        if (!ensureStaffItemAccess(req.user, existingItem.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to delete this category item' });
        }

        const item = await Inventory.findByIdAndDelete(req.params.itemId);

        res.json({ success: true, message: 'Item deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ───────────────────────────────────────
// 🛒 BOOKING ENDPOINTS
// ───────────────────────────────────────

// @desc    Create a new booking
// @route   POST /api/unimart/book
// @access  Private
router.post('/book', protect, async (req, res) => {
    try {
        const { itemId, quantity, type } = req.body;

        if (!itemId || !quantity || !type) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        // Fetch item
        const item = await Inventory.findById(itemId);
        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        if (item.isAvailable === false) {
            return res.status(400).json({ success: false, message: 'This item is currently unavailable' });
        }

        // Check stock availability
        if (item.stock < quantity) {
            return res.status(400).json({ success: false, message: `Insufficient stock. Available: ${item.stock}` });
        }

        // Generate booking ID
        const bookingId = `B${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Calculate total price
        const totalPrice = item.price * quantity;

        // Set expiration time (10 minutes from now)
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        // Create booking record
        const booking = await UniMartBooking.create({
            bookingId,
            userId: req.user._id,
            itemId,
            quantity,
            type,
            totalPrice,
            expiresAt
        });

        // Temporarily reduce stock
        item.stock -= quantity;
        await item.save();

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            booking: {
                bookingId: booking.bookingId,
                itemId: booking.itemId,
                itemName: item.name,
                quantity: booking.quantity,
                totalPrice: booking.totalPrice,
                expiresAt: booking.expiresAt,
                reviewed: booking.reviewed,
                type: booking.type
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Book all items in cart as a single order
// @route   POST /api/unimart/book-cart
// @access  Private
router.post('/book-cart', protect, async (req, res) => {
    try {
        const { cartItems } = req.body;

        if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
            return res.status(400).json({ success: false, message: 'Cart items are required' });
        }

        // Validate all items exist and have sufficient stock
        const items = [];
        let totalPrice = 0;
        let cartType = 'mixed';

        for (const cartItem of cartItems) {
            const item = await Inventory.findById(cartItem.itemId);
            if (!item) {
                return res.status(404).json({ success: false, message: `Item ${cartItem.itemName} not found` });
            }

            if (item.isAvailable === false) {
                return res.status(400).json({ success: false, message: `${item.name} is currently unavailable` });
            }

            if (item.stock < cartItem.quantity) {
                return res.status(400).json({ success: false, message: `Insufficient stock for ${item.name}. Available: ${item.stock}` });
            }

            items.push({
                itemId: item._id,
                itemName: item.name,
                quantity: cartItem.quantity,
                price: item.price,
                category: item.category
            });

            totalPrice += item.price * cartItem.quantity;

            // Determine cart type (if all items are same category)
            if (cartType === 'mixed') {
                cartType = item.category;
            } else if (cartType !== item.category) {
                cartType = 'mixed';
            }
        }

        // Generate booking ID
        const bookingId = `B${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Set expiration time (10 minutes from now)
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        // Create single booking record for all items
        const booking = await UniMartBooking.create({
            bookingId,
            userId: req.user._id,
            items,
            type: cartType,
            totalPrice,
            expiresAt,
            isCartOrder: true
        });

        // Reduce stock for all items
        for (const item of items) {
            await Inventory.findByIdAndUpdate(
                item.itemId,
                { $inc: { stock: -item.quantity } },
                { new: true }
            );
        }

        res.status(201).json({
            success: true,
            message: 'Cart booked successfully as single order',
            booking: {
                bookingId: booking.bookingId,
                items: booking.items,
                totalPrice: booking.totalPrice,
                expiresAt: booking.expiresAt,
                reviewed: booking.reviewed,
                type: booking.type,
                isCartOrder: true
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get user's active bookings
// @route   GET /api/unimart/bookings
// @access  Private
router.get('/bookings', protect, async (req, res) => {
    try {
        const bookings = await UniMartBooking.find({ userId: req.user._id, status: 'active' })
            .populate('itemId', 'name price')
            .populate('items.itemId', 'name price');

        const now = new Date();
        const activeBookings = [];

        for (const booking of bookings) {
            if (booking.expiresAt > now) {
                // Handle cart orders
                if (booking.isCartOrder && booking.items.length > 0) {
                    activeBookings.push({
                        bookingId: booking.bookingId,
                        items: booking.items,
                        totalPrice: booking.totalPrice,
                        expiresAt: booking.expiresAt,
                        reviewed: booking.reviewed,
                        type: booking.type,
                        isCartOrder: true,
                        timeRemaining: Math.ceil((booking.expiresAt - now) / 1000)
                    });
                } else {
                    // Handle single item orders
                    activeBookings.push({
                        bookingId: booking.bookingId,
                        itemId: booking.itemId._id,
                        itemName: booking.itemId.name,
                        quantity: booking.quantity,
                        totalPrice: booking.totalPrice,
                        expiresAt: booking.expiresAt,
                        reviewed: booking.reviewed,
                        type: booking.type,
                        isCartOrder: false,
                        timeRemaining: Math.ceil((booking.expiresAt - now) / 1000)
                    });
                }
            }
        }

        res.json({ success: true, bookings: activeBookings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Update booking quantity
// @route   PUT /api/unimart/bookings/:bookingId
// @access  Private
router.put('/bookings/:bookingId', protect, async (req, res) => {
    try {
        const { newQuantity, itemIndex } = req.body;

        if (!newQuantity || newQuantity < 1) {
            return res.status(400).json({ 
                success: false, 
                message: 'Quantity must be at least 1' 
            });
        }

        // Find the booking
        const booking = await UniMartBooking.findOne({ 
            bookingId: req.params.bookingId, 
            userId: req.user._id 
        });

        if (!booking) {
            return res.status(404).json({ 
                success: false, 
                message: 'Booking not found' 
            });
        }

        // Handle cart orders with individual item updates
        if (booking.isCartOrder && itemIndex !== undefined) {
            if (itemIndex < 0 || itemIndex >= booking.items.length) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid item index' 
                });
            }

            const cartItem = booking.items[itemIndex];
            const item = await Inventory.findById(cartItem.itemId);
            if (!item) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Item not found' 
                });
            }

            // Calculate quantities
            const oldQuantity = cartItem.quantity;
            const quantityDifference = newQuantity - oldQuantity;

            // Check if new quantity exceeds available stock
            if (quantityDifference > 0 && item.stock < quantityDifference) {
                return res.status(400).json({ 
                    success: false, 
                    message: `Insufficient stock. Only ${item.stock} more items available` 
                });
            }

            // Update stock
            item.stock -= quantityDifference;
            await item.save();

            // Update the specific item in the cart order
            cartItem.quantity = newQuantity;
            
            // Recalculate total price
            let newTotal = 0;
            booking.items.forEach(cartItem => {
                newTotal += cartItem.price * cartItem.quantity;
            });
            booking.totalPrice = newTotal;
            booking.expiresAt = new Date(Date.now() + 10 * 60 * 1000); // Reset to 10 minutes
            await booking.save();

            res.json({
                success: true,
                message: 'Cart item quantity updated successfully',
                booking: {
                    bookingId: booking.bookingId,
                    items: booking.items,
                    totalPrice: booking.totalPrice,
                    expiresAt: booking.expiresAt,
                    reviewed: booking.reviewed,
                    type: booking.type,
                    isCartOrder: booking.isCartOrder
                }
            });
        } 
        // Handle single item bookings
        else if (!booking.isCartOrder) {
            const item = await Inventory.findById(booking.itemId);
            if (!item) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'Item not found' 
                });
            }

            // Calculate quantities
            const oldQuantity = booking.quantity;
            const quantityDifference = newQuantity - oldQuantity;

            // Check if new quantity exceeds available stock
            if (quantityDifference > 0 && item.stock < quantityDifference) {
                return res.status(400).json({ 
                    success: false, 
                    message: `Insufficient stock. Only ${item.stock} more items available` 
                });
            }

            // If reducing quantity, check minimum
            if (newQuantity < 1) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Minimum quantity is 1. Cancel booking to remove it.' 
                });
            }

            // Check against max (original stock + current reserved quantity for this booking)
            const originalStock = item.stock + oldQuantity;
            if (newQuantity > originalStock) {
                return res.status(400).json({ 
                    success: false, 
                    message: `Maximum available quantity is ${originalStock}` 
                });
            }

            // Update stock
            item.stock -= quantityDifference;
            await item.save();

            // Update booking quantity and reset timer
            booking.quantity = newQuantity;
            booking.totalPrice = item.price * newQuantity;
            booking.expiresAt = new Date(Date.now() + 10 * 60 * 1000); // Reset to 10 minutes
            await booking.save();

            res.json({
                success: true,
                message: 'Booking quantity updated successfully',
                booking: {
                    bookingId: booking.bookingId,
                    itemId: booking.itemId,
                    quantity: booking.quantity,
                    totalPrice: booking.totalPrice,
                    expiresAt: booking.expiresAt,
                    reviewed: booking.reviewed,
                    type: booking.type
                }
            });
        } else {
            return res.status(400).json({ 
                success: false, 
                message: 'Cannot update this booking type' 
            });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Cancel a booking
// @route   DELETE /api/unimart/bookings/:bookingId
// @access  Private
router.delete('/bookings/:bookingId', protect, async (req, res) => {
    try {
        const booking = await UniMartBooking.findOne({ bookingId: req.params.bookingId, userId: req.user._id });

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        // Restore stock
        const item = await Inventory.findById(booking.itemId);
        if (item) {
            item.stock += booking.quantity;
            await item.save();
        }

        // Mark booking as expired
        booking.status = 'expired';
        await booking.save();

        res.json({ success: true, message: 'Booking cancelled and stock restored' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ───────────────────────────────────────
// 🖨️ PRINT REQUEST ENDPOINTS
// ───────────────────────────────────────

// @desc    Upload a document for printing
// @route   POST /api/unimart/print/upload
// @access  Private
router.post('/print/upload', protect, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const fileUrl = `/uploads/${req.file.filename}`;

        res.json({
            success: true,
            message: 'File uploaded successfully',
            fileUrl,
            fileName: req.file.originalname
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Calculate print cost
// @route   POST /api/unimart/print/calculate
// @access  Public
router.post('/print/calculate', async (req, res) => {
    try {
        const { pages, type, copies } = req.body;

        if (!pages || !type || !copies) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        // Pricing logic
        const pricePerPageBW = 5; // Rs. per page (B&W)
        const pricePerPageColor = 20; // Rs. per page (Color)

        const pricePerPage = type === 'color' ? pricePerPageColor : pricePerPageBW;
        const totalCost = pages * copies * pricePerPage;

        res.json({
            success: true,
            total: totalCost,
            breakdown: {
                pages,
                copies,
                pricePerPage,
                type
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Confirm print request
// @route   POST /api/unimart/print/confirm
// @access  Private
router.post('/print/confirm', protect, async (req, res) => {
    try {
        const { fileUrl, copies, type, pages, fileName, total } = req.body;

        if (!fileUrl || !copies || !type || !pages || !fileName || !total) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        // Generate print ID
        const printId = `P${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Create print request record
        const printRequest = await PrintRequest.create({
            printId,
            userId: req.user._id,
            fileUrl,
            fileName,
            copies,
            printType: type,
            pages,
            total
        });

        res.status(201).json({
            success: true,
            message: 'Print request submitted successfully',
            printRequest: {
                printId: printRequest.printId,
                fileName: printRequest.fileName,
                copies: printRequest.copies,
                type: printRequest.printType,
                total: printRequest.total,
                status: printRequest.status
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get user's print requests
// @route   GET /api/unimart/print
// @access  Private
router.get('/print', protect, async (req, res) => {
    try {
        const printRequests = await PrintRequest.find({ userId: req.user._id });

        res.json({
            success: true,
            printRequests
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Cancel a pending print request
// @route   DELETE /api/unimart/print/:printId
// @access  Private
router.delete('/print/:printId', protect, async (req, res) => {
    try {
        const printRequest = await PrintRequest.findOne({ 
            printId: req.params.printId, 
            userId: req.user._id 
        });

        if (!printRequest) {
            return res.status(404).json({ success: false, message: 'Print request not found' });
        }

        // Only allow cancellation if status is pending
        if (printRequest.status !== 'pending') {
            return res.status(400).json({ 
                success: false, 
                message: `Cannot cancel print request with status: ${printRequest.status}` 
            });
        }

        // Mark the request as cancelled so the final state remains visible
        printRequest.status = 'cancelled';
        await printRequest.save();

        res.json({ 
            success: true, 
            message: 'Print request cancelled successfully' 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Update a pending print request
// @route   PUT /api/unimart/print/:printId
// @access  Private
router.put('/print/:printId', protect, async (req, res) => {
    try {
        const { copies, type, pages, total } = req.body;

        const printRequest = await PrintRequest.findOne({ 
            printId: req.params.printId, 
            userId: req.user._id 
        });

        if (!printRequest) {
            return res.status(404).json({ success: false, message: 'Print request not found' });
        }

        // Only allow updates if status is pending
        if (printRequest.status !== 'pending') {
            return res.status(400).json({ 
                success: false, 
                message: `Cannot update print request with status: ${printRequest.status}` 
            });
        }

        // Update the print request
        if (copies !== undefined) printRequest.copies = copies;
        if (type !== undefined) printRequest.printType = type;
        if (pages !== undefined) printRequest.pages = pages;
        if (total !== undefined) printRequest.total = total;

        await printRequest.save();

        res.json({
            success: true,
            message: 'Print request updated successfully',
            printRequest: {
                printId: printRequest.printId,
                fileName: printRequest.fileName,
                copies: printRequest.copies,
                type: printRequest.printType,
                pages: printRequest.pages,
                total: printRequest.total,
                status: printRequest.status
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get all print requests for staff dashboard
// @route   GET /api/unimart/print/staff/all
// @access  Private - Staff/Admin/Management only
router.get('/print/staff/all', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { status } = req.query;
        const query = {};

        if (status && ['pending', 'ready', 'completed', 'cancelled'].includes(status)) {
            query.status = status;
        }

        const printRequests = await PrintRequest.find(query)
            .populate('userId', 'firstName lastName username sliitId email')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            printRequests: printRequests.map((request) => ({
                _id: request._id,
                printId: request.printId,
                userId: request.userId,
                fileUrl: request.fileUrl,
                fileName: request.fileName,
                copies: request.copies,
                printType: request.printType,
                pages: request.pages,
                total: request.total,
                status: request.status,
                createdAt: request.createdAt,
                updatedAt: request.updatedAt
            }))
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Update a print request status for staff dashboard
// @route   PUT /api/unimart/print/staff/:printId/status
// @access  Private - Staff/Admin/Management only
router.put('/print/staff/:printId/status', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { status } = req.body;

        if (!['ready', 'cancelled'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Status must be ready or cancelled' });
        }

        const printRequest = await PrintRequest.findOne({ printId: req.params.printId });

        if (!printRequest) {
            return res.status(404).json({ success: false, message: 'Print request not found' });
        }

        if (printRequest.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: `Cannot update print request with status: ${printRequest.status}`
            });
        }

        printRequest.status = status;
        await printRequest.save();

        res.json({
            success: true,
            message: `Print request ${status === 'ready' ? 'accepted' : 'cancelled'} successfully`,
            printRequest: {
                printId: printRequest.printId,
                fileName: printRequest.fileName,
                copies: printRequest.copies,
                type: printRequest.printType,
                pages: printRequest.pages,
                total: printRequest.total,
                status: printRequest.status
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ───────────────────────────────────────
// ⭐ REVIEW & RATING ENDPOINTS
// ───────────────────────────────────────

// @desc    Submit a review for a booked item
// @route   POST /api/unimart/reviews
// @access  Private
router.post('/reviews', protect, async (req, res) => {
    try {
        const { bookingId, itemId, rating, reviewText, category, cartItemIndex } = req.body;

        if (!bookingId || !itemId || !rating || !category) {
            return res.status(400).json({ 
                success: false, 
                message: 'Missing required fields: bookingId, itemId, rating, category' 
            });
        }

        if (rating < 1 || rating > 5) {
            return res.status(400).json({ 
                success: false, 
                message: 'Rating must be between 1 and 5' 
            });
        }

        // Verify the booking belongs to the user
        const booking = await UniMartBooking.findOne({ 
            bookingId, 
            userId: req.user._id 
        });

        if (!booking) {
            return res.status(404).json({ 
                success: false, 
                message: 'Booking not found or does not belong to user' 
            });
        }

        // For cart orders, extract itemId from the items array if not provided
        let actualItemId = itemId;
        let normalizedCartItemIndex = 0; // Default to 0 for single items
        
        if (booking.isCartOrder && cartItemIndex !== undefined) {
            if (cartItemIndex < 0 || cartItemIndex >= booking.items.length) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Invalid cart item index' 
                });
            }
            actualItemId = booking.items[cartItemIndex].itemId;
            normalizedCartItemIndex = cartItemIndex;
        }

        // Create unique review ID for cart items
        // For single items: bookingId + itemId + 0
        // For cart items: bookingId + itemId + cartItemIndex
        const reviewIdentifier = `${bookingId}-${actualItemId}-${normalizedCartItemIndex}`;

        // Check if review already exists for this specific item
        const existingReview = await Review.findOne({ 
            bookingId,
            itemId: actualItemId,
            cartItemIndex: normalizedCartItemIndex
        });

        // Update existing review or create new one
        let review;
        if (existingReview) {
            // Update the existing review
            review = await Review.findByIdAndUpdate(
                existingReview._id,
                {
                    rating: Math.round(rating),
                    reviewText: reviewText || ''
                },
                { new: true }
            );
        } else {
            // Create the review
            review = await Review.create({
                itemId: actualItemId,
                userId: req.user._id,
                bookingId,
                rating: Math.round(rating),
                reviewText: reviewText || '',
                category,
                cartItemIndex: normalizedCartItemIndex
            });
        }

        // For single item bookings, mark entire booking as reviewed
        // For cart bookings, we'll check when all items are reviewed
        if (!booking.isCartOrder) {
            booking.reviewed = true;
            await booking.save();
        } else {
            // Check if all items in cart have been reviewed
            const totalItems = booking.items.length;
            const reviewedItems = await Review.countDocuments({
                bookingId,
                category
            });
            
            if (reviewedItems >= totalItems) {
                booking.reviewed = true;
                await booking.save();
            }
        }

        // Calculate and update average rating for the item
        const allReviews = await Review.find({ itemId: actualItemId });
        const averageRating = allReviews.length > 0 
            ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(2)
            : 0;

        await Inventory.findByIdAndUpdate(actualItemId, {
            averageRating: parseFloat(averageRating),
            reviewCount: allReviews.length
        });

        res.status(201).json({
            success: true,
            message: 'Review submitted successfully',
            review: {
                rating: review.rating,
                reviewText: review.reviewText,
                createdAt: review.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get reviews for staff dashboard
// @route   GET /api/unimart/reviews/staff/all
// @access  Private - Staff/Admin/Management only
router.get('/reviews/staff/all', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { category, rating, reply } = req.query;
        const scopedCategory = getScopedCategoryForStaff(req.user);
        const filter = {};

        if (scopedCategory) {
            filter.category = scopedCategory;
        } else if (category && ALLOWED_CATEGORIES.includes(category)) {
            filter.category = category;
        }

        if (rating) {
            const numericRating = Number(rating);
            if (Number.isInteger(numericRating) && numericRating >= 1 && numericRating <= 5) {
                filter.rating = numericRating;
            }
        }

        if (reply === 'replied') {
            filter['staffReply.message'] = { $exists: true, $ne: '' };
        }

        if (reply === 'not_replied') {
            filter.$or = [
                { staffReply: { $exists: false } },
                { 'staffReply.message': { $exists: false } },
                { 'staffReply.message': '' }
            ];
        }

        const reviews = await Review.find(filter)
            .populate('itemId', 'name category image')
            .populate('userId', 'username firstName lastName')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            reviews: reviews.map((review) => ({
                _id: review._id,
                itemId: review.itemId,
                userId: review.userId,
                category: review.category,
                rating: review.rating,
                reviewText: review.reviewText,
                createdAt: review.createdAt,
                staffReply: {
                    message: review.staffReply?.message || '',
                    repliedByName: review.staffReply?.repliedByName || '',
                    repliedAt: review.staffReply?.repliedAt || null,
                    updatedAt: review.staffReply?.updatedAt || null
                }
            }))
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Add or update staff reply for a review
// @route   PUT /api/unimart/reviews/staff/:reviewId/reply
// @access  Private - Staff/Admin/Management only
router.put('/reviews/staff/:reviewId/reply', protect, checkRole(STAFF_ROLES), async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ success: false, message: 'Reply message is required' });
        }

        if (message.trim().length > 500) {
            return res.status(400).json({ success: false, message: 'Reply must be less than 500 characters' });
        }

        const review = await Review.findById(req.params.reviewId);
        if (!review) {
            return res.status(404).json({ success: false, message: 'Review not found' });
        }

        if (!ensureStaffItemAccess(req.user, review.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to reply to this review' });
        }

        const now = new Date();
        const trimmedMessage = message.trim();
        const replierName = `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.username || 'Staff';

        review.staffReply = {
            message: trimmedMessage,
            repliedBy: req.user._id,
            repliedByName: replierName,
            repliedAt: review.staffReply?.repliedAt || now,
            updatedAt: now
        };

        await review.save();

        res.json({
            success: true,
            message: 'Review reply saved successfully',
            review: {
                _id: review._id,
                staffReply: {
                    message: review.staffReply.message,
                    repliedByName: review.staffReply.repliedByName,
                    repliedAt: review.staffReply.repliedAt,
                    updatedAt: review.staffReply.updatedAt
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get all reviews for an item
// @route   GET /api/unimart/items/:itemId/reviews
// @access  Public
router.get('/items/:itemId/reviews', async (req, res) => {
    try {
        const { itemId } = req.params;

        const reviews = await Review.find({ itemId })
            .populate('userId', 'username')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            reviews: reviews.map(r => ({
                id: r._id,
                rating: r.rating,
                reviewText: r.reviewText,
                userName: r.userId?.username || 'Anonymous User',
                createdAt: r.createdAt,
                staffReply: {
                    message: r.staffReply?.message || '',
                    repliedByName: r.staffReply?.repliedByName || '',
                    repliedAt: r.staffReply?.repliedAt || null,
                    updatedAt: r.staffReply?.updatedAt || null
                }
            }))
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get item with rating summary
// @route   GET /api/unimart/items/:itemId/summary
// @access  Public
router.get('/items/:itemId/summary', async (req, res) => {
    try {
        const { itemId } = req.params;
        const item = await Inventory.findById(itemId);

        if (!item) {
            return res.status(404).json({ success: false, message: 'Item not found' });
        }

        res.json({
            success: true,
            item: {
                _id: item._id,
                name: item.name,
                price: item.price,
                description: item.description,
                stock: item.stock,
                category: item.category,
                image: item.image,
                averageRating: item.averageRating,
                reviewCount: item.reviewCount
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// ───────────────────────────────────────
// 📋 COMPLAINT ENDPOINTS
// ───────────────────────────────────────

// @desc    Submit a complaint (only visible to staff/admin)
// @route   POST /api/unimart/complaints
// @access  Private
router.post('/complaints', protect, async (req, res) => {
    try {
        const { bookingId, itemId, category, complaintType, title, description, attachments } = req.body;

        if (!category || !complaintType || !title || !description) {
            return res.status(400).json({ 
                success: false, 
                message: 'category, complaintType, title, and description are required' 
            });
        }

        let normalizedItemId = itemId || null;

        if (bookingId) {
            const booking = await UniMartBooking.findOne({
                bookingId,
                userId: req.user._id
            });

            if (!booking) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found or does not belong to user'
                });
            }

            if (normalizedItemId) {
                if (!bookingHasItem(booking, normalizedItemId)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Selected item does not belong to this booking'
                    });
                }
            } else if (!booking.isCartOrder && booking.itemId) {
                normalizedItemId = booking.itemId;
            }
        }

        if (normalizedItemId) {
            const linkedItem = await Inventory.findById(normalizedItemId).select('_id category');
            if (!linkedItem) {
                return res.status(404).json({
                    success: false,
                    message: 'Selected complaint item was not found'
                });
            }

            if (category !== 'general' && linkedItem.category && linkedItem.category !== category) {
                return res.status(400).json({
                    success: false,
                    message: 'Complaint category does not match selected item category'
                });
            }
        }

        const complaint = await UniMartComplaint.create({
            userId: req.user._id,
            bookingId: bookingId || null,
            itemId: normalizedItemId || null,
            category,
            complaintType,
            title,
            description,
            attachments: attachments || [],
            priority: 'medium'
        });

        res.status(201).json({
            success: true,
            message: 'Complaint submitted successfully',
            complaint
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get user's complaints
// @route   GET /api/unimart/complaints
// @access  Private
router.get('/complaints', protect, async (req, res) => {
    try {
        const complaints = await UniMartComplaint.find({ userId: req.user._id })
            .populate('userId', 'firstName lastName email')
            .populate('itemId', 'name category image price')
            .populate('staffReply.repliedBy', 'firstName lastName')
            .populate('resolvedBy', 'firstName lastName')
            .sort({ createdAt: -1 });

        res.json({ success: true, complaints });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get all complaints (Staff/Admin/Management only)
// @route   GET /api/unimart/complaints/staff/all
// @access  Private - Staff/Admin/Management only
router.get('/complaints/staff/all', protect, checkRole(['staff', 'admin', 'management']), async (req, res) => {
    try {
        const { status, priority, category } = req.query;
        const scopedCategory = getScopedCategoryForStaff(req.user);
        
        let filter = {};
        if (status) filter.status = status;
        if (priority) filter.priority = priority;

        if (scopedCategory) {
            filter.category = scopedCategory;
        } else if (category) {
            filter.category = category;
        }

        const complaints = await UniMartComplaint.find(filter)
            .populate('userId', 'firstName lastName email sliitId')
            .populate('itemId', 'name category')
            .populate('internalNotes.staffId', 'firstName lastName')
            .populate('staffReply.repliedBy', 'firstName lastName')
            .populate('resolvedBy', 'firstName lastName')
            .sort({ priority: -1, createdAt: -1 });

        res.json({ success: true, complaints });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get complaint by ID (Staff/Admin/Management only)
// @route   GET /api/unimart/complaints/staff/:complaintId
// @access  Private - Staff/Admin/Management only
router.get('/complaints/staff/:complaintId', protect, checkRole(['staff', 'admin', 'management']), async (req, res) => {
    try {
        const complaint = await UniMartComplaint.findById(req.params.complaintId)
            .populate('userId', 'firstName lastName email sliitId phone')
            .populate('itemId', 'name category price')
            .populate('internalNotes.staffId', 'firstName lastName')
            .populate('staffReply.repliedBy', 'firstName lastName')
            .populate('resolvedBy', 'firstName lastName');

        if (!complaint) {
            return res.status(404).json({ success: false, message: 'Complaint not found' });
        }

        if (!ensureStaffItemAccess(req.user, complaint.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to access this complaint' });
        }

        res.json({ success: true, complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Update complaint status and priority (Staff/Admin/Management only)
// @route   PUT /api/unimart/complaints/staff/:complaintId/status
// @access  Private - Staff/Admin/Management only
router.put('/complaints/staff/:complaintId/status', protect, checkRole(['staff', 'admin', 'management']), async (req, res) => {
    try {
        const { status, priority } = req.body;

        const complaint = await UniMartComplaint.findById(req.params.complaintId);
        if (!complaint) {
            return res.status(404).json({ success: false, message: 'Complaint not found' });
        }

        if (!ensureStaffItemAccess(req.user, complaint.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to update this complaint' });
        }

        if (status) complaint.status = status;
        if (priority) complaint.priority = priority;

        await complaint.save();

        res.json({ success: true, message: 'Complaint updated', complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Add internal note to complaint (Staff/Admin/Management only)
// @route   POST /api/unimart/complaints/staff/:complaintId/note
// @access  Private - Staff/Admin/Management only
router.post('/complaints/staff/:complaintId/note', protect, checkRole(['staff', 'admin', 'management']), async (req, res) => {
    try {
        const { note } = req.body;

        if (!note) {
            return res.status(400).json({ success: false, message: 'Note is required' });
        }

        const complaint = await UniMartComplaint.findById(req.params.complaintId);
        if (!complaint) {
            return res.status(404).json({ success: false, message: 'Complaint not found' });
        }

        if (!ensureStaffItemAccess(req.user, complaint.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to update this complaint' });
        }

        complaint.internalNotes.push({
            staffId: req.user._id,
            note
        });

        await complaint.save();

        res.json({ 
            success: true, 
            message: 'Internal note added', 
            complaint: await complaint.populate('internalNotes.staffId', 'firstName lastName') 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Add or update staff reply for complaint (visible to user)
// @route   PUT /api/unimart/complaints/staff/:complaintId/reply
// @access  Private - Staff/Admin/Management only
router.put('/complaints/staff/:complaintId/reply', protect, checkRole(['staff', 'admin', 'management']), async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({ success: false, message: 'Reply message is required' });
        }

        const trimmedMessage = message.trim();
        if (trimmedMessage.length > 500) {
            return res.status(400).json({ success: false, message: 'Reply must be less than 500 characters' });
        }

        const complaint = await UniMartComplaint.findById(req.params.complaintId);
        if (!complaint) {
            return res.status(404).json({ success: false, message: 'Complaint not found' });
        }

        if (!ensureStaffItemAccess(req.user, complaint.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to reply to this complaint' });
        }

        const now = new Date();
        const replierName = `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.username || 'Staff';

        complaint.staffReply = {
            message: trimmedMessage,
            repliedBy: req.user._id,
            repliedByName: replierName,
            repliedAt: complaint.staffReply?.repliedAt || now,
            updatedAt: now
        };

        await complaint.save();
        await complaint.populate('staffReply.repliedBy', 'firstName lastName');

        res.json({
            success: true,
            message: 'Complaint reply saved successfully',
            complaint
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Resolve complaint (Staff/Admin/Management only)
// @route   PUT /api/unimart/complaints/staff/:complaintId/resolve
// @access  Private - Staff/Admin/Management only
router.put('/complaints/staff/:complaintId/resolve', protect, checkRole(['staff', 'admin', 'management']), async (req, res) => {
    try {
        const { resolution, status } = req.body;

        if (!resolution) {
            return res.status(400).json({ success: false, message: 'Resolution is required' });
        }

        const complaint = await UniMartComplaint.findById(req.params.complaintId);
        if (!complaint) {
            return res.status(404).json({ success: false, message: 'Complaint not found' });
        }

        if (!ensureStaffItemAccess(req.user, complaint.category)) {
            return res.status(403).json({ success: false, message: 'Not allowed to resolve this complaint' });
        }

        complaint.resolution = resolution;
        complaint.status = status || 'resolved';
        complaint.resolvedBy = req.user._id;
        complaint.resolvedAt = new Date();

        await complaint.save();

        res.json({ success: true, message: 'Complaint resolved', complaint });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Delete complaint (Admin/Management only)
// @route   DELETE /api/unimart/complaints/staff/:complaintId
// @access  Private - Admin/Management only
router.delete('/complaints/staff/:complaintId', protect, checkRole(['admin', 'management']), async (req, res) => {
    try {
        const complaint = await UniMartComplaint.findByIdAndDelete(req.params.complaintId);
        if (!complaint) {
            return res.status(404).json({ success: false, message: 'Complaint not found' });
        }

        res.json({ success: true, message: 'Complaint deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
