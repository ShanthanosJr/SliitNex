import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useSoulSync } from '../../hooks/useSoulSync';
import { fetchMatches, removeProfileFromFeed, triggerRefresh, fetchConnections, clearRefreshFlag, updateFilters } from '../../redux/slices/soulSyncSlice';
import SoulSyncSearchBar from '../../components/soulsync/SoulSyncSearchBar';
import SoulSyncFilterDrawer from '../../components/soulsync/SoulSyncFilterDrawer';
import SoulSyncToast from '../../components/soulsync/SoulSyncToast';

const SwipeFeedPage = () => {
    // Track current page for Nexia context awareness
    React.useEffect(() => {
        try {
            sessionStorage.setItem('soulsync_last_page', JSON.stringify({ page: 'Discover / Swipe', detail: null, ts: Date.now() }));
        } catch (_) {}
    }, []);
    const dispatch = useDispatch();
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();

    // Global State
    const { feed: stack, loadingFeed: loading, needsRefresh, filters } = useSelector(state => state.soulSync);
    const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

    // Toast state
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
    }, []);

    const dismissToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    useEffect(() => {
        if (stack.length === 0 || needsRefresh) {
            dispatch(fetchMatches(10));
        }
        // eslint-disable-next-line
    }, [needsRefresh]);

    const handleStartChat = (profileId) => {
        navigate(`/soulsync/profile/view/${profileId}`);
    };

    const handleSearch = (query) => {
        dispatch(updateFilters({ searchQuery: query }));
    };

    const handleFiltersChange = (newFilters) => {
        dispatch(updateFilters(newFilters));
    };

    const handleApplyFilters = () => {
        setIsFilterDrawerOpen(false);
    };

    const handleClearFilters = () => {
        dispatch(updateFilters({
            year: [],
            semester: '',
            relationshipGoals: 'any',
            minTrustScore: 0,
            verifiedOnly: false,
            interests: [],
            vibeTags: [],
            onlineRecently: false,
            searchQuery: ''
        }));
    };

    const handleSwipeAction = async (direction, profileId) => {
        const action = direction === 'right' ? 'like' : 'pass';

        // Optimistic UI Removal
        dispatch(removeProfileFromFeed(profileId));

        try {
            console.log(`[SWIPE DEBUG] Sending API call for ${profileId} with action ${action}`);
            const res = await apiCall('/swipe', 'POST', { targetUserId: profileId, action });
            console.log(`[SWIPE DEBUG] API Response:`, res);

            dispatch(triggerRefresh());
            dispatch(fetchConnections());

            if (res.success === false) {
                console.error(`[SWIPE DEBUG] API returned success: false!`, res.message);
                addToast("Error: " + res.message, 'info');
            } else if (res.isMatch) {
                addToast("It's a mutual connection — say hello!", 'match');
            } else if (res.message === 'Already swiped') {
                addToast("You already swiped this user.", 'info');
            } else if (action === 'like') {
                addToast("Connection request sent!", 'info');
            } else {
                console.log(`[SWIPE DEBUG] Valid pass action`);
            }
        } catch (err) {
            console.error('[SWIPE DEBUG] Swipe error catch block:', err);
            addToast(`Network Error: ${err.message}`, 'info');
        }

        if (stack.length <= 3) {
            dispatch(fetchMatches(10));
        }
    };

    const handleSaveAction = async (profileId) => {
        try {
            const res = await apiCall('/save', 'POST', { targetUserId: profileId });
            if (res.isSaved) {
                addToast('Profile saved to your bookmarks.', 'bookmark');
            } else {
                addToast('Removed from bookmarks.', 'unbookmark');
            }
            dispatch(triggerRefresh());
            dispatch(fetchConnections());
        } catch (err) {
            console.error('Save error:', err);
        }
    };

    if (loading && stack.length === 0) {
        return (
            <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center">
                <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    className="font-serif text-primary text-2xl"
                >
                    Curating your ecosystem...
                </motion.div>
            </div>
        );
    }

    return (
        <div className="theme-soulsync min-h-screen bg-background text-text font-sans p-4 sm:p-6 md:p-8 pb-32 overflow-y-auto">
            {/* Toast Portal */}
            <SoulSyncToast toasts={toasts} onDismiss={dismissToast} />

            <div className="max-w-4xl mx-auto w-full flex flex-col animate-fade-in">

                {/* Header Section */}
                <header className="flex justify-between items-center mb-6 pb-4 border-b border-divider">
                    <div>
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-2 block">Discovery</span>
                        <h1 className="font-serif text-3xl font-normal text-primary">Find Connections</h1>
                    </div>
                    <Link to="/soulsync" className="text-xs font-bold tracking-widest uppercase opacity-60 hover:opacity-100 hover:text-primary transition-colors">
                        &larr; Hub
                    </Link>
                </header>

                {/* Search and Filter Controls */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                    <div className="flex-1">
                        <SoulSyncSearchBar onSearch={handleSearch} />
                    </div>
                    <button
                        onClick={() => setIsFilterDrawerOpen(true)}
                        className="px-6 py-3 border border-divider text-text-secondary text-sm font-bold tracking-widest uppercase hover:border-text transition-colors flex items-center gap-2 whitespace-nowrap"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        Refine
                    </button>
                </div>

                {/* Card Area */}
                <div className="relative w-full min-h-[700px] mb-24 flex justify-center items-center">
                    <AnimatePresence>
                        {stack.map((match, index) => {
                            const isTop = index === 0;
                            const { profile, score, commonGenres, commonArtists } = match;
                            const hasMusicOverlap = (commonGenres?.length > 0) || (commonArtists?.length > 0);


                            // Resolve photo with fallback
                            const photos = Array.isArray(profile.profilePictures) ? profile.profilePictures.filter(Boolean) : [];
                            const photoSrc = photos.length > 0 ? photos[0] : (profile.profilePicture || null);

                            return (
                                isTop && (
                                    <motion.div
                                        key={profile._id}
                                        className="w-full max-w-lg bg-surface border border-divider shadow-strong rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing"
                                        initial={{ scale: 0.95, opacity: 0, y: 50 }}
                                        animate={{ scale: 1, opacity: 1, y: 0 }}
                                        exit={{ scale: 0.9, opacity: 0, transition: { duration: 0.2 } }}
                                        drag="x"
                                        dragConstraints={{ left: 0, right: 0 }}
                                        onDragEnd={(e, { offset }) => {
                                            const swipeThreshold = 100;
                                            if (offset.x > swipeThreshold) {
                                                handleSwipeAction('right', profile._id);
                                            } else if (offset.x < -swipeThreshold) {
                                                handleSwipeAction('left', profile._id);
                                            }
                                        }}
                                        whileDrag={{ scale: 1.05 }}
                                    >
                                        {/* Image Section */}
                                        <div className="h-[300px] bg-soft-surface relative select-none">
                                            {photoSrc ? (
                                                <img
                                                    src={photoSrc}
                                                    alt="Profile"
                                                    className="w-full h-full object-cover pointer-events-none"
                                                    onError={(e) => { e.target.style.display = 'none'; }}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-6xl text-text-muted select-none pointer-events-none">
                                                    {profile.incognitoAvatar || '✨'}
                                                </div>
                                            )}

                                            <div className="absolute top-3 left-3 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-divider shadow-sm">
                                                <span className="text-[10px] font-bold tracking-widest uppercase text-primary">Compatibility: {score}%</span>
                                            </div>

                                            <div className="absolute top-3 right-3 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-divider shadow-sm">
                                                <span className="text-[10px] font-bold tracking-widest uppercase text-text-secondary">Trust: {profile.trustScore || 50}</span>
                                            </div>

                                            {hasMusicOverlap && (
                                                <div className="absolute bottom-3 left-3 bg-primary/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-primary/30 shadow-sm">
                                                    <span className="text-[10px] font-bold tracking-widest uppercase text-primary flex items-center gap-1">
                                                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
                                                        </svg>
                                                        Music vibe: {[
                                                            commonGenres?.length > 0 ? `${commonGenres.length} shared genre${commonGenres.length > 1 ? 's' : ''}` : null,
                                                            commonArtists?.length > 0 ? `${commonArtists.length} shared artist${commonArtists.length > 1 ? 's' : ''}` : null
                                                        ].filter(Boolean).join(' · ')}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Content Section */}
                                        <div className="p-6" onClick={() => handleStartChat(profile._id)} style={{ cursor: 'pointer' }}>
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex-1">
                                                    <h2 className="font-serif text-2xl text-primary mb-1">{profile.firstName} {profile.lastName}</h2>
                                                    <p className="text-xs font-light text-text-secondary uppercase tracking-wide">
                                                        {profile.year ? `Year ${profile.year}` : ''}{profile.relationshipGoals && ` • ${profile.relationshipGoals}`}
                                                    </p>
                                                </div>
                                            </div>

                                            <p className="text-text-secondary font-light leading-relaxed mb-5 line-clamp-2 text-sm">
                                                {profile.bio || 'No biography provided. Discover more by connecting.'}
                                            </p>

                                            <div className="flex gap-2 flex-wrap mb-5">
                                                {(profile.interests || []).slice(0, 3).map((i, idx) => (
                                                    <span key={idx} className="text-[10px] border border-divider text-text-secondary px-2.5 py-1 rounded-sm truncate max-w-[120px]">{i}</span>
                                                ))}
                                                {(profile.hobbies || []).slice(0, 2).map((h, idx) => (
                                                    <span key={idx} className="text-[10px] bg-soft-surface text-text-muted px-2.5 py-1 rounded-sm truncate max-w-[120px]">{h}</span>
                                                ))}
                                            </div>

                                            <div className="mt-4 pt-4 border-t border-divider">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-primary flex items-center gap-2 hover:gap-3 transition-all cursor-pointer">
                                                    Check Out Profile <span className="text-lg">&rarr;</span>
                                                </span>
                                            </div>
                                        </div>
                                    </motion.div>
                                )
                            );
                        })}
                    </AnimatePresence>

                    {/* Action Buttons */}
                    {stack.length > 0 && (
                        <div className="absolute bottom-[-50px] left-1/2 transform -translate-x-1/2 flex gap-8 z-50 pointer-events-auto">
                            <motion.button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSwipeAction('left', stack[0].profile._id); }}
                                whileHover={{ scale: 1.08 }}
                                whileTap={{ scale: 0.93 }}
                                className="w-16 h-16 rounded-full border-2 border-divider bg-surface flex items-center justify-center text-2xl text-text-muted hover:bg-soft-surface hover:text-primary hover:border-primary hover:shadow-lg transition-colors duration-300"
                                title="Pass"
                            >
                                ✕
                            </motion.button>
                            <motion.button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSaveAction(stack[0].profile._id); }}
                                whileHover={{ scale: 1.1, rotate: -8 }}
                                whileTap={{ scale: 0.9 }}
                                className="w-12 h-12 rounded-full border-2 border-divider bg-surface flex items-center justify-center text-xl text-[#B89F8B] hover:bg-soft-surface hover:text-primary hover:border-primary hover:shadow-lg transition-colors duration-300 self-center"
                                title="Bookmark Profile"
                            >
                                🔖
                            </motion.button>
                            <motion.button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSwipeAction('right', stack[0].profile._id); }}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.93 }}
                                className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/80 text-background flex items-center justify-center text-2xl hover:shadow-xl transition-shadow duration-300"
                                title="Like"
                            >
                                ❤
                            </motion.button>
                        </div>
                    )}

                    {stack.length === 0 && !loading && (
                        <div className="absolute inset-0 flex flex-col justify-center items-center text-center animate-fade-in">
                            <h2 className="font-serif text-4xl text-primary mb-6">Ecosystem Explored</h2>
                            <p className="text-text-secondary font-light mb-10 max-w-md mx-auto leading-relaxed">
                                You've seen all potential connections matching your current parameters. Expand your search or check back later.
                            </p>
                            <button
                                onClick={() => dispatch(fetchMatches(10))}
                                className="px-8 py-4 border border-divider text-text-secondary text-sm uppercase tracking-widest font-bold hover:bg-soft-surface hover:border-text transition-all duration-300"
                            >
                                Refresh Feed
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <SoulSyncFilterDrawer
                isOpen={isFilterDrawerOpen}
                onClose={() => setIsFilterDrawerOpen(false)}
                filters={filters}
                onFiltersChange={handleFiltersChange}
                onApplyFilters={handleApplyFilters}
                onClearFilters={handleClearFilters}
            />
        </div>
    );
};

export default SwipeFeedPage;
