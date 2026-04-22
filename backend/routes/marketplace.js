const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Listing = require('../models/Listing');
const User = require('../models/User');

const VALID_STATUSES = ['available', 'reserved', 'sold'];
const VALID_CATEGORIES = ['Books', 'Electronics', 'Stationery', 'Clothing', 'Bags', 'Gaming', 'Other'];
const VALID_CONDITIONS = ['Brand New', 'Good', 'Fair'];
const VALID_MEETUP_PLACES = [
    'New Canteen',
    'Engineering Building',
    'IT Faculty',
    'Library',
    'Main Gate',
    'Student Center'
];

const toStatus = (value) => {
    if (!value) return undefined;
    const normalized = String(value).trim().toLowerCase();
    return VALID_STATUSES.includes(normalized) ? normalized : undefined;
};

const parseSort = (sort) => {
    switch (sort) {
        case 'priceAsc':
            return { price: 1 };
        case 'priceDesc':
            return { price: -1 };
        case 'oldest':
            return { createdAt: 1 };
        default:
            return { createdAt: -1 };
    }
};

const buildQuery = (query) => {
    const filter = {};

    if (query.mine === 'true') {
        filter.ownerKey = query.ownerKey || 'demo-rk';
    }

    if (query.status) {
        const status = toStatus(query.status);
        if (status) filter.status = status;
    }

    if (query.category && VALID_CATEGORIES.includes(query.category)) {
        filter.category = query.category;
    }

    if (query.condition && VALID_CONDITIONS.includes(query.condition)) {
        filter.condition = query.condition;
    }

    if (query.search) {
        filter.title = { $regex: String(query.search), $options: 'i' };
    }

    return filter;
};

const normalizePayload = (payload = {}) => {
    const next = {
        title: payload.title?.trim(),
        description: payload.description?.trim() || '',
        category: payload.category,
        condition: payload.condition,
        price: Number(payload.price),
        negotiable: Boolean(payload.negotiable),
        status: toStatus(payload.status) || 'available',
        ownerKey: payload.ownerKey || 'demo-rk',
        sellerName: payload.sellerName?.trim() || 'Ravishan K.',
    };

    if (payload.imageBase64) {
        next.images = [payload.imageBase64];
    } else if (Array.isArray(payload.images)) {
        next.images = payload.images;
    }

    return next;
};

const validatePayload = (payload, { partial = false } = {}) => {
    const errors = [];

    if (!partial || payload.title !== undefined) {
        if (!payload.title || payload.title.length < 5) errors.push('Title must be at least 5 characters.');
    }

    if (!partial || payload.category !== undefined) {
        if (!VALID_CATEGORIES.includes(payload.category)) errors.push('Invalid category.');
    }

    if (!partial || payload.condition !== undefined) {
        if (!VALID_CONDITIONS.includes(payload.condition)) errors.push('Invalid condition.');
    }

    if (!partial || payload.price !== undefined) {
        if (!Number.isFinite(payload.price) || payload.price <= 0) errors.push('Price must be a positive number.');
    }

    if (payload.status !== undefined && !VALID_STATUSES.includes(payload.status)) {
        errors.push('Invalid status value.');
    }

    return errors;
};

const recalculateTrustScore = (currentScore, rating) => {
    const safeCurrent = Number.isFinite(currentScore) ? currentScore : 90;
    const safeRating = Math.min(5, Math.max(1, Number(rating)));
    const ratingScore = safeRating * 20;
    return Math.round((safeCurrent * 0.8) + (ratingScore * 0.2));
};

const isValidScheduleDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return false;

    const selectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return selectedDate.getTime() >= today.getTime();
};

const normalizeMeetupPlace = (value) => {
    const place = String(value || '').trim();
    return VALID_MEETUP_PLACES.includes(place) ? place : '';
};

// @desc    Get all active listings
// @route   GET /api/marketplace/listings
// @access  Public
router.get('/listings', async (req, res) => {
    try {
        const filter = buildQuery(req.query);
        const listings = await Listing.find(filter)
            .populate('seller', 'firstName lastName reputationScore')
            .sort(parseSort(req.query.sort));
        res.json({ success: true, listings });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Get listing by id
// @route   GET /api/marketplace/listings/:id
// @access  Public
router.get('/listings/:id', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid listing id' });
        }
        const listing = await Listing.findById(req.params.id).populate('seller', 'firstName lastName reputationScore');
        if (!listing) {
            return res.status(404).json({ success: false, message: 'Listing not found' });
        }
        return res.json({ success: true, listing });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Create a listing
// @route   POST /api/marketplace/listings
// @access  Public (demo mode)
router.post('/listings', async (req, res) => {
    try {
        const normalized = normalizePayload(req.body);
        const errors = validatePayload(normalized);
        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: errors.join(' ') });
        }

        const listing = await Listing.create(normalized);
        res.status(201).json({ success: true, listing });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Update a listing
// @route   PUT /api/marketplace/listings/:id
// @access  Public (demo mode)
router.put('/listings/:id', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid listing id' });
        }
        const normalized = normalizePayload(req.body);
        const errors = validatePayload(normalized, { partial: false });
        if (errors.length > 0) {
            return res.status(400).json({ success: false, message: errors.join(' ') });
        }

        const listing = await Listing.findByIdAndUpdate(
            req.params.id,
            normalized,
            { new: true, runValidators: true }
        ).populate('seller', 'firstName lastName reputationScore');

        if (!listing) {
            return res.status(404).json({ success: false, message: 'Listing not found' });
        }

        return res.json({ success: true, listing });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Update listing status only
// @route   PATCH /api/marketplace/listings/:id/status
// @access  Public (demo mode)
router.patch('/listings/:id/status', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid listing id' });
        }
        const status = toStatus(req.body.status);
        if (!status) {
            return res.status(400).json({ success: false, message: 'Invalid status value.' });
        }

        const update = { status };
        if (status === 'reserved') {
            update.reservedByKey = req.body.buyerKey || 'demo-buyer';
            update.reservedByName = req.body.buyerName || 'Demo Buyer';
            update.soldToKey = '';
            update.soldToName = '';
            update.soldAt = null;
        }
        if (status === 'available') {
            update.reservedByKey = '';
            update.reservedByName = '';
            update.soldToKey = '';
            update.soldToName = '';
            update.soldAt = null;
        }
        if (status === 'sold') {
            update.soldToKey = req.body.soldToKey || req.body.buyerKey || '';
            update.soldToName = req.body.soldToName || req.body.buyerName || '';
            update.soldAt = new Date();
        }

        const listing = await Listing.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });

        if (!listing) {
            return res.status(404).json({ success: false, message: 'Listing not found' });
        }

        return res.json({ success: true, listing });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Buyer creates a scheduled purchase request
// @route   POST /api/marketplace/listings/:id/purchase-requests
// @access  Public (demo mode)
router.post('/listings/:id/purchase-requests', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid listing id' });
        }

        const buyerKey = (req.body.buyerKey || 'demo-buyer').trim();
        const buyerName = (req.body.buyerName || 'Demo Buyer').trim();
        const scheduleAt = req.body.scheduledAt;
        const place = normalizeMeetupPlace(req.body.place);
        const note = (req.body.note || '').trim();

        if (!isValidScheduleDate(scheduleAt)) {
            return res.status(400).json({ success: false, message: 'Please select a valid schedule date.' });
        }

        if (!place) {
            return res.status(400).json({ success: false, message: 'Please select a valid meetup place.' });
        }

        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ success: false, message: 'Listing not found' });
        }
        if (listing.status === 'sold') {
            return res.status(400).json({ success: false, message: 'This item is already sold.' });
        }

        const hasPending = listing.purchaseRequests.some((request) =>
            request.buyerKey === buyerKey && request.status === 'pending'
        );
        if (hasPending) {
            return res.status(400).json({ success: false, message: 'You already have a pending request for this listing.' });
        }

        listing.purchaseRequests.push({
            buyerKey,
            buyerName,
            scheduledAt: new Date(scheduleAt),
            place,
            note
        });
        listing.status = 'reserved';
        listing.reservedByKey = buyerKey;
        listing.reservedByName = buyerName;

        await listing.save();

        return res.status(201).json({ success: true, listing, message: 'Purchase request sent to seller.' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Seller accepts or rejects a purchase request
// @route   PATCH /api/marketplace/listings/:id/purchase-requests/:requestId
// @access  Public (demo mode)
router.patch('/listings/:id/purchase-requests/:requestId', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid listing id' });
        }

        const decision = String(req.body.decision || '').trim().toLowerCase();
        if (!['accepted', 'rejected'].includes(decision)) {
            return res.status(400).json({ success: false, message: 'Decision must be accepted or rejected.' });
        }

        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ success: false, message: 'Listing not found' });
        }

        const request = listing.purchaseRequests.id(req.params.requestId);
        if (!request) {
            return res.status(404).json({ success: false, message: 'Purchase request not found.' });
        }
        if (request.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'This request was already handled.' });
        }

        request.status = decision;
        request.respondedAt = new Date();

        if (decision === 'accepted') {
            listing.status = 'reserved';
            listing.reservedByKey = request.buyerKey;
            listing.reservedByName = request.buyerName;

            listing.purchaseRequests.forEach((entry) => {
                if (String(entry._id) !== String(request._id) && entry.status === 'pending') {
                    entry.status = 'rejected';
                    entry.respondedAt = new Date();
                }
            });
        }

        if (decision === 'rejected') {
            if (listing.reservedByKey === request.buyerKey && listing.reservedByName === request.buyerName) {
                listing.reservedByKey = '';
                listing.reservedByName = '';
            }

            const hasAccepted = listing.purchaseRequests.some((entry) => entry.status === 'accepted');
            const hasOtherPending = listing.purchaseRequests.some((entry) => entry.status === 'pending');
            if (!hasAccepted && !hasOtherPending) {
                listing.status = 'available';
                listing.reservedByKey = '';
                listing.reservedByName = '';
            }
        }

        await listing.save();

        return res.json({ success: true, listing, message: `Request ${decision} successfully.` });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Delete listing
// @route   DELETE /api/marketplace/listings/:id
// @access  Public (demo mode)
router.delete('/listings/:id', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid listing id' });
        }
        const listing = await Listing.findByIdAndDelete(req.params.id);
        if (!listing) {
            return res.status(404).json({ success: false, message: 'Listing not found' });
        }

        return res.json({ success: true, message: 'Listing deleted' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

// @desc    Add review for sold listing and update seller trust score
// @route   POST /api/marketplace/listings/:id/reviews
// @access  Public (demo mode)
router.post('/listings/:id/reviews', async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid listing id' });
        }

        const reviewerKey = (req.body.reviewerKey || 'demo-buyer').trim();
        const reviewerName = (req.body.reviewerName || 'Demo Buyer').trim();
        const rating = Number(req.body.rating);
        const comment = (req.body.comment || '').trim();

        if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
        }
        if (comment.length < 5) {
            return res.status(400).json({ success: false, message: 'Comment must be at least 5 characters.' });
        }

        const listing = await Listing.findById(req.params.id);
        if (!listing) {
            return res.status(404).json({ success: false, message: 'Listing not found' });
        }
        if (listing.status !== 'sold') {
            return res.status(400).json({ success: false, message: 'Reviews can be submitted only after item is sold.' });
        }

        const alreadyReviewed = listing.reviews.some((r) => r.reviewerKey === reviewerKey);
        if (alreadyReviewed) {
            return res.status(400).json({ success: false, message: 'You already submitted feedback for this item.' });
        }

        listing.reviews.push({ reviewerKey, reviewerName, rating, comment });
        listing.reviewCount = listing.reviews.length;
        listing.sellerTrustScore = recalculateTrustScore(listing.sellerTrustScore, rating);

        await listing.save();

        if (listing.seller) {
            await User.findByIdAndUpdate(listing.seller, { reputationScore: listing.sellerTrustScore });
        }

        const populatedListing = await Listing.findById(listing._id).populate('seller', 'firstName lastName reputationScore');
        return res.json({ success: true, listing: populatedListing, message: 'Feedback submitted successfully.' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
