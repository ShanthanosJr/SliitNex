const mongoose = require('mongoose');

const InventorySchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0 },
    isAvailable: { type: Boolean, default: true },
    category: { type: String, enum: ['food', 'stationery'], default: 'food' }, // Type of item
    image: { type: String, default: null }, // Image URL
    lockedUntil: { type: Date, default: null }, // Concurrency lock for cart reserve
    lockedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    averageRating: { type: Number, default: 0, min: 0, max: 5 }, // Average rating (0-5)
    reviewCount: { type: Number, default: 0, min: 0 } // Total number of reviews
}, { timestamps: true });

module.exports = mongoose.model('Inventory', InventorySchema);
