import React from 'react';
import { Link } from 'react-router-dom';

const Marketplace = () => {
    return (
        <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
            <Link to="/" className="text-primary hover:underline font-bold mb-6 inline-block">&larr; Back to Dashboard</Link>

            <h1 className="text-3xl font-black text-accent mb-4">🏷️ Campus Marketplace</h1>
            <p className="opacity-80 mb-8">Member 02: Implement listings CRUD, reputation checks, and image uploads.</p>

            <div className="flex justify-between items-center mb-6 border-b border-border pb-4">
                <h2 className="text-xl font-bold">Recent Listings</h2>
                <button className="bg-primary text-background px-4 py-2 rounded font-bold">Post New Item</button>
            </div>

            <div className="space-y-4">
                {[1, 2].map(i => (
                    <div key={i} className="flex border border-border p-4 rounded bg-background items-center">
                        <div className="w-16 h-16 bg-border rounded mr-4"></div>
                        <div className="flex-1">
                            <h3 className="font-bold">Used Laptop {i}</h3>
                            <p className="text-sm opacity-70">Seller Trust: 105</p>
                        </div>
                        <div className="text-right">
                            <span className="block font-black text-primary">Rs. 45000</span>
                            <span className="text-xs px-2 py-1 bg-green-500/20 text-green-500 rounded mt-1 inline-block">Available</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Marketplace;
