import React from 'react';

const RatingBadge = ({ averageRating = 0, reviewCount = 0, showText = true }) => {
    const renderStars = () => {
        return (
            <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className="text-xs md:text-sm">
                        {star <= Math.round(averageRating) ? '⭐' : '☆'}
                    </span>
                ))}
            </div>
        );
    };

    return (
        <div className="flex items-center gap-2">
            {renderStars()}
            {showText && (
                <span className="text-xs md:text-sm text-text-secondary font-semibold">
                    {averageRating > 0 ? averageRating.toFixed(1) : 'No'} ({reviewCount})
                </span>
            )}
        </div>
    );
};

export default RatingBadge;
