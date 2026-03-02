import React from 'react';
import { Link } from 'react-router-dom';

const Synergy = () => {
    return (
        <div className="animate-fade-in p-6 bg-surface border border-border rounded-xl">
            <Link to="/" className="text-primary hover:underline font-bold mb-6 inline-block">&larr; Back to Dashboard</Link>

            <h1 className="text-3xl font-black text-accent mb-4">💻 Project Synergy</h1>
            <p className="opacity-80 mb-8">Member 03: Develop skill matching algorithms and bounty system here.</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <h2 className="text-xl font-bold border-b border-border pb-2 mb-4">Top Talents</h2>
                    <div className="space-y-3">
                        {['React Dev', 'Python Scripting', 'UI/UX'].map((skill, i) => (
                            <div key={i} className="bg-background border border-border p-3 rounded flex justify-between">
                                <span>User_{i + 100}</span>
                                <span className="text-primary font-mono text-sm">{skill}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h2 className="text-xl font-bold border-b border-border pb-2 mb-4">Open Bounties</h2>
                    <div className="space-y-3">
                        {[1, 2].map(i => (
                            <div key={i} className="bg-background border border-border p-3 rounded">
                                <h4 className="font-bold">Need simple API endpoint</h4>
                                <div className="flex justify-between text-sm mt-2 opacity-80">
                                    <span>Reward: 50 pts</span>
                                    <button className="text-primary hover:underline font-bold">Apply</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Synergy;
