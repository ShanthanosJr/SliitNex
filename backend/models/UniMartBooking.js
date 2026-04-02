const mongoose = require('mongoose');

const UniMartBookingSchema = new mongoose.Schema({
    bookingId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: false }, // Optional for cart orders
    quantity: { type: Number, required: false, min: 1 }, // Optional for cart orders
    items: [{ // For cart orders with multiple items
        itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory' },
        itemName: String,
        quantity: { type: Number, min: 1 },
        price: Number,
        category: String
    }],
    type: { type: String, enum: ['food', 'stationery', 'mixed'], required: true },
    totalPrice: { type: Number, required: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } }, // TTL index for auto-cleanup
    status: { type: String, enum: ['active', 'expired', 'completed'], default: 'active' },
    reviewed: { type: Boolean, default: false }, // Track if user has reviewed this booking
    isCartOrder: { type: Boolean, default: false } // Flag to identify cart orders
}, { timestamps: true });

module.exports = mongoose.model('UniMartBooking', UniMartBookingSchema);
