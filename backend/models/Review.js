const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Inventory', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bookingId: { type: String, required: true }, // Reference to the booking that generated this review
    rating: { type: Number, required: true, min: 1, max: 5 }, // Star rating (1-5)
    reviewText: { type: String, default: '' }, // Optional review text
    category: { type: String, enum: ['food', 'stationery'], required: true },
    cartItemIndex: { type: Number, default: 0 }, // For cart orders - identifies which item in the cart (0 for single items)
    staffReply: {
        message: { type: String, default: '' },
        repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminStaff', default: null },
        repliedByName: { type: String, default: '' },
        repliedAt: { type: Date, default: null },
        updatedAt: { type: Date, default: null }
    }
}, { timestamps: true });

// Create index to prevent duplicate reviews per booking-item combination
ReviewSchema.index({ 
    bookingId: 1, 
    itemId: 1,
    cartItemIndex: 1 
}, { unique: true });
ReviewSchema.index({ itemId: 1 }); // For getting reviews by item
ReviewSchema.index({ userId: 1 }); // For getting user's reviews
ReviewSchema.index({ category: 1, createdAt: -1 });
ReviewSchema.index({ 'staffReply.repliedAt': -1 });

module.exports = mongoose.model('Review', ReviewSchema);
