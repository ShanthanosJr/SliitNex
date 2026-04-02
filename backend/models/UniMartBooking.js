const mongoose = require('mongoose');

const UniMartBookingSchema = new mongoose.Schema({
    bookingId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: true },
    quantity: { type: Number, required: true, min: 1 },
    type: { type: String, enum: ['food', 'stationery'], required: true },
    totalPrice: { type: Number, required: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } }, // TTL index for auto-cleanup
    status: { type: String, enum: ['active', 'expired', 'completed'], default: 'active' },
    reviewed: { type: Boolean, default: false } // Track if user has reviewed this booking
}, { timestamps: true });

module.exports = mongoose.model('UniMartBooking', UniMartBookingSchema);
