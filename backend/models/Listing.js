const mongoose = require('mongoose');

const ListingSchema = new mongoose.Schema({
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    images: [{ type: String }],
    status: { type: String, enum: ['available', 'reserved', 'sold'], default: 'available' },
    trustScoreRequired: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Listing', ListingSchema);
