import React, { useState } from 'react';
import { motion } from 'framer-motion';

const CartReviewBatch = ({ booking, items, onSubmit, loading = false, onClose }) => {
    const [reviews, setReviews] = useState(() => {
        // Initialize reviews object with empty state for each item
        return items.reduce((acc, item, idx) => {
            acc[idx] = { rating: 0, text: '' };
            return acc;
        }, {});
    });
    const [hoverRating, setHoverRating] = useState({});

    const handleRatingChange = (itemIdx, rating) => {
        setReviews(prev => ({
            ...prev,
            [itemIdx]: { ...prev[itemIdx], rating }
        }));
    };

    const handleTextChange = (itemIdx, text) => {
        setReviews(prev => ({
            ...prev,
            [itemIdx]: { ...prev[itemIdx], text: text.slice(0, 300) }
        }));
    };

    const handleSubmitAll = async () => {
        // Check if at least one review has a rating
        const hasAtLeastOneReview = Object.values(reviews).some(r => r.rating > 0);
        if (!hasAtLeastOneReview) {
            alert('Please rate at least one item');
            return;
        }

        try {
            // Prepare all reviews for submission
            const reviewsToSubmit = items
                .map((item, idx) => {
                    if (reviews[idx].rating === 0) return null; // Skip unrated items
                    
                    return {
                        bookingId: booking.bookingId,
                        itemId: typeof item.itemId === 'string' ? item.itemId : item.itemId?._id || item.itemId,
                        rating: reviews[idx].rating,
                        reviewText: reviews[idx].text,
                        category: item.category || booking.type,
                        cartItemIndex: idx
                    };
                })
                .filter(r => r !== null);

            // Submit all reviews
            await onSubmit(reviewsToSubmit);
        } catch (error) {
            console.error('Error submitting batch reviews:', error);
        }
    };

    const renderStars = (itemIdx) => {
        const rating = reviews[itemIdx]?.rating || 0;
        const hover = hoverRating[itemIdx] || 0;

        return (
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        onClick={() => handleRatingChange(itemIdx, star)}
                        onMouseEnter={() => setHoverRating(prev => ({ ...prev, [itemIdx]: star }))}
                        onMouseLeave={() => setHoverRating(prev => ({ ...prev, [itemIdx]: 0 }))}
                        className="text-2xl transition-transform hover:scale-110 focus:outline-none"
                    >
                        {star <= (hover || rating) ? '⭐' : '☆'}
                    </button>
                ))}
            </div>
        );
    };

    const allRated = Object.values(reviews).every(r => r.rating > 0);
    const ratedCount = Object.values(reviews).filter(r => r.rating > 0).length;
    const hasAtLeastOneReview = Object.values(reviews).some(r => r.rating > 0);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-primary/20 bg-soft-surface rounded-lg p-6"
        >
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-lg font-bold text-text">Review Cart Items</h3>
                    <p className="text-text-secondary text-sm mt-1">
                        {ratedCount}/{items.length} items rated
                    </p>
                </div>
                <button
                    onClick={onClose}
                    className="text-text-muted hover:text-text transition"
                >
                    ✕
                </button>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto mb-6">
                {items.map((item, idx) => (
                    <div key={idx} className="border border-border rounded p-4 bg-background">
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <p className="font-semibold text-text">{item.itemName}</p>
                                <p className="text-text-secondary text-xs">Qty: {item.quantity}</p>
                            </div>
                            {reviews[idx]?.rating > 0 && (
                                <span className="text-xs bg-primary text-background px-2 py-1 rounded">
                                    {reviews[idx].rating}⭐
                                </span>
                            )}
                        </div>

                        {/* Stars */}
                        <div className="mb-3">
                            {renderStars(idx)}
                        </div>

                        {/* Review Text */}
                        <textarea
                            value={reviews[idx]?.text || ''}
                            onChange={(e) => handleTextChange(idx, e.target.value)}
                            placeholder="Share your thoughts about this item (optional)"
                            className="w-full bg-surface border border-border rounded px-2 py-1 text-text text-sm resize-none focus:outline-none focus:border-primary text-xs"
                            rows="2"
                        />
                        <p className="text-text-muted text-xs mt-1">
                            {(reviews[idx]?.text || '').length}/300 characters
                        </p>
                    </div>
                ))}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-border">
                <button
                    onClick={onClose}
                    className="flex-1 border border-border bg-background text-text py-2 rounded font-bold hover:bg-hover transition"
                    disabled={loading}
                >
                    Cancel
                </button>
                <button
                    onClick={handleSubmitAll}
                    disabled={!hasAtLeastOneReview || loading}
                    className="flex-1 bg-primary text-background py-2 rounded font-bold hover:opacity-90 disabled:opacity-50 transition"
                >
                    {loading ? 'Submitting...' : `Submit ${ratedCount} Review${ratedCount !== 1 ? 's' : ''}`}
                </button>
            </div>
        </motion.div>
    );
};

export default CartReviewBatch;
