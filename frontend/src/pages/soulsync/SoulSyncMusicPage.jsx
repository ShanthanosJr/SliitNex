import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';
import SoulSyncToast from '../../components/soulsync/SoulSyncToast';

const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    show: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: 'easeOut', delay: i * 0.1 },
    }),
};

const SoulSyncMusicPage = () => {
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();

    const [myProfile, setMyProfile] = useState(null);
    const [feedTracks, setFeedTracks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
    }, []);

    const dismissToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            // Fetch my profile for "My Music Vibe"
            const profileRes = await apiCall('/profile/me');
            if (profileRes.success) setMyProfile(profileRes.profile);

            // Fetch music feed
            const feedRes = await apiCall('/music/feed');
            if (feedRes.success) setFeedTracks(feedRes.tracks);
        } catch (err) {
            console.error('Failed to load music data:', err);
            addToast('Could not load your music feed.', 'error');
        } finally {
            setLoading(false);
        }
    }, [apiCall, addToast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleShareToChat = async (track) => {
        try {
            // This would ideally open a modal to pick a conversation
            // For now, let's redirect to chat or show a message
            addToast(`"${track.title}" is ready to be shared in chat!`, 'info');
            // Mocking a share action: navigate to chat with track info
            navigate('/soulsync/chat', { state: { sharedTrack: track } });
        } catch (err) {
            console.error('Share failed:', err);
        }
    };

    if (loading && !myProfile) {
        return (
            <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center">
                <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    className="font-serif text-primary text-2xl"
                >
                    Tuning the ecosystem...
                </motion.div>
            </div>
        );
    }

    return (
        <div className="theme-soulsync min-h-screen bg-background text-text font-sans p-4 sm:p-8 md:p-12 pb-32 overflow-y-auto">
            <SoulSyncToast toasts={toasts} onDismiss={dismissToast} />

            <div className="max-w-6xl mx-auto animate-fade-in">
                {/* Header */}
                <header className="flex justify-between items-center mb-12 pb-4 border-b border-divider">
                    <div>
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-2 block">Curation</span>
                        <h1 className="font-serif text-4xl text-primary">Soul-Sync Music</h1>
                    </div>
                    <Link to="/soulsync" className="text-xs font-bold tracking-widest uppercase opacity-60 hover:opacity-100 hover:text-primary transition-all duration-300">
                        &larr; Back to Hub
                    </Link>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left Column: My Music Vibe */}
                    <div className="lg:col-span-1 space-y-8">
                        <motion.div
                            className="bg-surface border border-divider p-8 rounded-2xl shadow-sm sticky top-8"
                            variants={fadeUp}
                            initial="hidden"
                            animate="show"
                        >
                            <h2 className="font-serif text-2xl text-primary mb-6">My Music Vibe</h2>
                            
                            {myProfile ? (
                                <div className="space-y-6">
                                    {/* Genres */}
                                    <div>
                                        <span className="text-[10px] font-bold uppercase text-text-muted mb-3 block opacity-70">My Genres</span>
                                        <div className="flex flex-wrap gap-2">
                                            {myProfile.favoriteGenres?.length > 0 ? (
                                                myProfile.favoriteGenres.map((g, idx) => (
                                                    <span key={idx} className="text-[10px] bg-primary/5 text-primary border border-primary/20 px-2 py-1 rounded">
                                                        {g}
                                                    </span>
                                                ))
                                            ) : (
                                                <p className="text-xs text-text-muted italic">No genres added yet.</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Artists */}
                                    <div>
                                        <span className="text-[10px] font-bold uppercase text-text-muted mb-3 block opacity-70">Top Artists</span>
                                        <div className="space-y-1">
                                            {myProfile.favoriteArtists?.length > 0 ? (
                                                myProfile.favoriteArtists.map((a, idx) => (
                                                    <p key={idx} className="text-sm text-text-secondary font-serif italic">{a}</p>
                                                ))
                                            ) : (
                                                <p className="text-xs text-text-muted italic">No artists added yet.</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* My Tracks */}
                                    <div>
                                        <span className="text-[10px] font-bold uppercase text-text-muted mb-3 block opacity-70">My Tracks</span>
                                        <div className="space-y-3">
                                            {myProfile.favoriteTracks?.map((track, idx) => (
                                                <div key={idx} className="p-3 bg-soft-surface rounded-xl border border-divider group hover:border-primary/30 transition-all">
                                                    <p className="text-xs font-bold text-text truncate">{track.title}</p>
                                                    <p className="text-[10px] text-text-muted truncate mb-2">{track.artist}</p>
                                                    <div className="flex gap-2">
                                                        <a href={track.url} target="_blank" rel="noopener noreferrer" className="text-[9px] font-bold uppercase tracking-widest text-primary hover:underline">Open</a>
                                                        <button onClick={() => handleShareToChat(track)} className="text-[9px] font-bold uppercase tracking-widest text-text-muted hover:text-text">Share</button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <Link to="/soulsync/profile/edit" className="block text-center py-3 border border-divider rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-soft-surface transition-colors">
                                        Update My Taste
                                    </Link>
                                </div>
                            ) : (
                                <p className="text-sm text-text-muted italic">Could not load profile details.</p>
                            )}
                        </motion.div>
                    </div>

                    {/* Right Column: Connections Feed */}
                    <div className="lg:col-span-2 space-y-8">
                        <motion.div
                            variants={fadeUp}
                            custom={1}
                            initial="hidden"
                            animate="show"
                        >
                            <h2 className="font-serif text-2xl text-primary mb-6">From My Connections</h2>
                            
                            {feedTracks.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {feedTracks.map((track, idx) => (
                                        <motion.div
                                            key={idx}
                                            className="bg-surface border border-divider p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow group relative"
                                            variants={fadeUp}
                                            custom={idx + 2}
                                            initial="hidden"
                                            animate="show"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-lg">
                                                        {track.addedBy?.profilePicture ? (
                                                            <img src={track.addedBy.profilePicture} alt="" className="w-full h-full object-cover rounded-full" />
                                                        ) : (
                                                            <span className="opacity-50">🎵</span>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Shared by</p>
                                                        <p className="text-sm text-text font-medium">{track.addedBy?.firstName || 'Anonymous'}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mb-6">
                                                <h3 className="font-serif text-xl text-primary leading-tight mb-1">{track.title}</h3>
                                                <p className="text-sm text-text-secondary italic">{track.artist}</p>
                                            </div>

                                            <div className="flex items-center gap-4 pt-4 border-t border-divider">
                                                <a
                                                    href={track.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex-1 text-center py-2 bg-primary text-background text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-primary/90 transition-all"
                                                >
                                                    Play Externally
                                                </a>
                                                <button
                                                    onClick={() => handleShareToChat(track)}
                                                    className="flex-1 text-center py-2 border border-divider text-text-secondary text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-soft-surface transition-all"
                                                >
                                                    Share to Chat
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-20 bg-soft-surface border border-dashed border-divider rounded-2xl">
                                    <p className="font-serif text-xl text-text-muted italic mb-2">The air is quiet...</p>
                                    <p className="text-sm text-text-muted px-4">Connections haven't added any tracks yet. Why not share yours first?</p>
                                </div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SoulSyncMusicPage;
