import React from 'react';
import clsx from 'clsx';

const StockBadge = ({ stock }) => {
    const isLowStock = stock < 5;

    return (
        <div className={clsx(
            'inline-block px-3 py-1 rounded-full text-xs font-bold',
            isLowStock
                ? 'bg-red-100 text-red-700'
                : 'bg-green-100 text-green-700'
        )}>
            {isLowStock ? '⚠️ LOW STOCK' : `✓ In Stock (${stock})`}
        </div>
    );
};

export default StockBadge;
