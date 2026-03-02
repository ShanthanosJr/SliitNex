import React from 'react';
import { Link } from 'react-router-dom';

const UniMart = () => {
    return (
        <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
            <Link to="/" className="text-primary hover:underline font-bold mb-6 inline-block">&larr; Back to Dashboard</Link>

            <h1 className="text-3xl font-black text-accent mb-4">🛒 Uni-Mart</h1>
            <p className="opacity-80 mb-8">Member 01: Build inventory model, lock system (10min reserve), and shopping cart UI here.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Placeholder Items */}
                {[1, 2, 3].map(i => (
                    <div key={i} className="border border-border p-4 rounded bg-background">
                        <div className="h-32 bg-border rounded mb-4 flex items-center justify-center font-bold opacity-50">Image Stub</div>
                        <h3 className="font-bold">Item {i}</h3>
                        <p className="text-primary mt-2 font-black">$Rs. 500</p>
                        <button className="w-full mt-4 bg-primary text-background py-2 rounded font-bold hover:opacity-90">Reserve (10m)</button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UniMart;
