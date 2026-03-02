import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const SoulSync = () => {
    const [incognito, setIncognito] = useState(false);

    return (
        <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
            <Link to="/" className="text-primary hover:underline font-bold mb-6 inline-block">&larr; Back to Dashboard</Link>

            <div className="flex justify-between items-start mb-4">
                <div>
                    <h1 className="text-3xl font-black text-accent mb-2">🤝 Soul-Sync</h1>
                    <p className="opacity-80">Member 04: Build interest matching & WebSocket chat here.</p>
                </div>

                <button
                    onClick={() => setIncognito(!incognito)}
                    className={`px-4 py-2 font-bold rounded flex items-center space-x-2 transition-colors ${incognito ? 'bg-primary text-background' : 'border border-border bg-background hover:bg-hover'}`}
                >
                    <span>{incognito ? '🕵️‍♂️' : '👁️'}</span>
                    <span>{incognito ? 'Incognito Mode' : 'Go Incognito'}</span>
                </button>
            </div>

            <div className="mt-8 border border-border rounded p-4 bg-background h-64 flex flex-col items-center justify-center text-center">
                <h3 className="text-2xl opacity-50 font-bold mb-2">WebSocket Chat Stub</h3>
                <p className="opacity-40">Connect to Socket.io here to enable real-time messaging</p>
            </div>
        </div>
    );
};

export default SoulSync;
