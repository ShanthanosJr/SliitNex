import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';

const SwipeFeedPage = () => {
    const { apiCall } = useSoulSync();
    const [stack, setStack] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFeed();
        // eslint-disable-next-line
    }, []);

    const fetchFeed = async () => {
        try {
            setLoading(true);
            const data = await apiCall('/matches?limit=10'); // get top 10 discovery matches
            setStack(data.matches || []);
        } catch (err) {
            console.error('Failed to load feed:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSwipe = async (direction, profileId) => {
        const action = direction === 'right' ? 'like' : 'pass';
        // Remove from UI stack
        setStack(prev => prev.filter(m => m.profile._id !== profileId));

        // Send to backend
        try {
            const res = await apiCall('/swipe', 'POST', { targetUserId: profileId, action });
            if (res.isMatch) {
                // Show match modal! (to implement later)
                alert("It's a Mutual Connection!");
            }
        } catch (err) {
            console.error('Swipe error:', err);
        }
        
        // If stack empty, fetch more
        if (stack.length <= 2) {
            fetchFeed(); // Prefetch more
        }
    };

    if (loading && stack.length === 0) {
        return <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center font-serif text-primary text-2xl animate-pulse">Curating your ecosystem...</div>;
    }

    return (
        <div className="theme-soulsync min-h-[calc(100vh-73px)] bg-background text-text font-sans p-4 sm:p-8 md:p-12 mb-0 pb-20 overflow-hidden flex flex-col">
            <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col animate-fade-in mt-4">
                
                <header className="flex justify-between items-center mb-8 pb-4 border-b border-divider shrink-0">
                    <div>
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-2 block">Discovery</span>
                        <h1 className="font-serif text-3xl font-normal text-primary">Find Connections</h1>
                    </div>
                    <Link to="/soulsync" className="text-xs font-bold tracking-widest uppercase opacity-60 hover:opacity-100 hover:text-primary transition-colors">
                        &larr; Hub
                    </Link>
                </header>

                <div className="relative flex-1 flex justify-center items-center w-full min-h-[500px]">
                    <AnimatePresence>
                        {stack.map((match, index) => {
                            const isTop = index === 0;
                            const { profile, score } = match;
                            
                            return (
                                isTop && (
                                    <motion.div
                                        key={profile._id}
                                        className="absolute w-full max-w-lg bg-surface border border-divider shadow-strong rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing"
                                        initial={{ scale: 0.95, opacity: 0, y: 50 }}
                                        animate={{ scale: 1, opacity: 1, y: 0 }}
                                        exit={{ scale: 0.9, opacity: 0, transition: { duration: 0.2 } }}
                                        drag="x"
                                        dragConstraints={{ left: 0, right: 0 }}
                                        onDragEnd={(e, { offset, velocity }) => {
                                            const swipeThreshold = 100;
                                            if (offset.x > swipeThreshold) {
                                                handleSwipe('right', profile._id);
                                            } else if (offset.x < -swipeThreshold) {
                                                handleSwipe('left', profile._id);
                                            }
                                        }}
                                        whileDrag={{ scale: 1.05 }}
                                    >
                                        <div className="h-96 bg-soft-surface relative select-none">
                                            {profile.profilePicture ? (
                                                <img src={profile.profilePicture} alt="Profile" className="w-full h-full object-cover pointer-events-none" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-6xl text-text-muted select-none pointer-events-none">{profile.incognitoAvatar || '✨'}</div>
                                            )}
                                            
                                            <div className="absolute top-4 left-4 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full border border-divider">
                                                <span className="text-[10px] font-bold tracking-widest uppercase text-primary">Compatibility: {score}%</span>
                                            </div>

                                            <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-md px-3 py-1 rounded-full border border-divider">
                                                <span className="text-[10px] font-bold tracking-widest uppercase text-text-secondary">Trust: {profile.trustScore || 50}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="p-8">
                                            <div className="flex justify-between items-end mb-4">
                                                <div>
                                                    <h2 className="font-serif text-3xl text-primary mb-1">{profile.firstName} {profile.lastName}</h2>
                                                    <p className="text-sm font-light text-text-secondary uppercase tracking-widest">{profile.year ? `Year ${profile.year}` : ''} • {profile.relationshipGoals || 'Networking'}</p>
                                                </div>
                                            </div>
                                            
                                            <p className="text-text-secondary font-light leading-relaxed mb-6 line-clamp-2">
                                                {profile.bio || "No biography provided. Discover more by connecting."}
                                            </p>

                                            <div className="flex gap-2 flex-wrap mb-6">
                                                {(profile.interests || []).slice(0, 3).map(i => (
                                                    <span key={i} className="text-xs border border-divider text-text-secondary px-3 py-1 rounded-sm">{i}</span>
                                                ))}
                                                {(profile.hobbies || []).slice(0, 2).map(h => (
                                                    <span key={h} className="text-xs bg-soft-surface text-text-muted px-3 py-1 rounded-sm">{h}</span>
                                                ))}
                                            </div>

                                            <div className="flex justify-between items-center border-t border-divider pt-6">
                                                <button onClick={() => handleSwipe('left', profile._id)} className="w-16 h-16 rounded-full border border-divider flex items-center justify-center text-text-muted hover:bg-soft-surface hover:text-primary transition-colors">
                                                    ✕
                                                </button>
                                                <button onClick={() => handleSwipe('right', profile._id)} className="w-16 h-16 rounded-full bg-primary text-background flex items-center justify-center hover:scale-105 transition-transform shadow-soft">
                                                    ❤
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )
                            );
                        })}
                    </AnimatePresence>

                    {stack.length === 0 && !loading && (
                        <div className="text-center animate-fade-in">
                            <h2 className="font-serif text-3xl text-primary mb-4">Ecosystem Explored</h2>
                            <p className="text-text-secondary font-light mb-8 max-w-sm mx-auto">You've seen all potential connections matching your current parameters. Expand your search or check back later.</p>
                            <button onClick={() => fetchFeed()} className="px-6 py-3 border border-divider text-text-secondary text-xs uppercase tracking-widest font-bold hover:bg-soft-surface transition-colors">
                                Refresh Feed
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SwipeFeedPage;
