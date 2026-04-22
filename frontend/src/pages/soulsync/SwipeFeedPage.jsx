import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useSoulSync } from '../../hooks/useSoulSync';
import { fetchMatches, removeProfileFromFeed, triggerRefresh, fetchConnections, clearRefreshFlag, updateFilters, fetchSecondLookMatches, removeProfileFromSecondLook } from '../../redux/slices/soulSyncSlice';
import SoulSyncSearchBar from '../../components/soulsync/SoulSyncSearchBar';
import SoulSyncFilterDrawer from '../../components/soulsync/SoulSyncFilterDrawer';
import SoulSyncToast from '../../components/soulsync/SoulSyncToast';

const SwipeFeedPage = () => {
    // Track current page for Nexia context awareness
    React.useEffect(() => {
        try {
            sessionStorage.setItem('soulsync_last_page', JSON.stringify({ page: 'Discover / Swipe', detail: null, ts: Date.now() }));
        } catch (_) { }
    }, []);
    const dispatch = useDispatch();
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();

    // Global State
    const { feed, secondLookFeed, loadingFeed, loadingSecondLook, needsRefresh, filters } = useSelector(state => state.soulSync);
    const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
    const [isSecondLookMode, setIsSecondLookMode] = useState(false);

    // Local Search Overlay State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearchingPopup, setIsSearchingPopup] = useState(false);

    // Active stack determination
    const stack = isSecondLookMode && secondLookFeed ? secondLookFeed : feed;
    const loading = isSecondLookMode ? loadingSecondLook : loadingFeed;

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
        if (!isSecondLookMode && (feed.length === 0 || needsRefresh)) {
            dispatch(fetchMatches(10));
        }
        // eslint-disable-next-line
    }, [needsRefresh, isSecondLookMode]);

    // If filters applied, turn off second look mode normally
    useEffect(() => {
        if (filters.year.length > 0 || filters.interests.length > 0) {
            setIsSecondLookMode(false);
        }
    }, [filters]);

    const handleStartChat = (profileId) => {
        navigate(`/soulsync/profile/view/${profileId}`);
    };

    const handleSearch = async (query) => {
        setSearchQuery(query);
        if (!query || query.trim() === '') {
            setSearchResults([]);
            return;
        }

        setIsSearchingPopup(true);
        try {
            const res = await apiCall(`/matches?name=${encodeURIComponent(query)}&limit=10`, 'GET');
            if (res.success) {
                setSearchResults(res.matches || []);
            }
        } catch (err) {
            console.error("Search popup error:", err);
        } finally {
            setIsSearchingPopup(false);
        }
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
        if (isSecondLookMode) {
            dispatch(removeProfileFromSecondLook(profileId));
        } else {
            dispatch(removeProfileFromFeed(profileId));
        }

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

        if (isSecondLookMode && secondLookFeed && secondLookFeed.length <= 1) {
            // Close mode after exhaustion
            setTimeout(() => setIsSecondLookMode(false), 800);
        } else if (!isSecondLookMode && feed.length <= 3) {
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
                    <div className="relative flex-1 z-50">
                        <SoulSyncSearchBar onSearch={handleSearch} />

                        {/* Search Results Dropdown Overlay */}
                        <AnimatePresence>
                            {searchQuery.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute top-full left-0 right-0 mt-2 bg-surface/95 backdrop-blur-md border border-divider shadow-strong rounded-xl overflow-hidden max-h-96 overflow-y-auto"
                                >
                                    {isSearchingPopup && searchResults.length === 0 ? (
                                        <div className="p-4 text-center text-text-muted text-sm font-serif">Searching...</div>
                                    ) : searchResults.length > 0 ? (
                                        <div className="flex flex-col">
                                            {searchResults.map((match) => {
                                                const p = match.profile;
                                                const hasPhoto = p.profilePictures?.length > 0 || p.profilePicture;
                                                const photoSrc = hasPhoto ? (p.profilePictures?.[0] || p.profilePicture) : null;
                                                return (
                                                    <div
                                                        key={p._id}
                                                        onClick={() => handleStartChat(p._id)}
                                                        className="flex items-center gap-4 p-4 border-b border-divider/50 hover:bg-soft-surface cursor-pointer group transition-colors"
                                                    >
                                                        <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-background border border-divider">
                                                            {photoSrc ? (
                                                                <img src={photoSrc} alt={p.firstName} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-xl">
                                                                    {p.incognitoAvatar || '✨'}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="font-serif text-primary text-lg group-hover:text-text transition-colors">
                                                                {p.firstName} {p.lastName}
                                                            </div>
                                                            <div className="text-xs text-text-muted">
                                                                {p.year ? `Year ${p.year}` : 'Student'} {p.relationshipGoals ? ` • ${p.relationshipGoals}` : ''}
                                                            </div>
                                                        </div>
                                                        <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                                            &rarr;
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <div className="p-6 text-center text-text-muted text-sm font-serif">
                                            No profiles found matching "{searchQuery}"
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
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
                                                {isSecondLookMode ? (
                                                    <span className="text-[10px] font-bold tracking-widest uppercase text-text-muted">Previously Passed</span>
                                                ) : (
                                                    <span className="text-[10px] font-bold tracking-widest uppercase text-primary">Compatibility: {score}%</span>
                                                )}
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
                        <div className="absolute inset-0 flex flex-col justify-center items-center text-center animate-fade-in px-4">
                            {!isSecondLookMode && (
                                <div className="max-w-3xl w-full mx-auto">
                                    <motion.div 
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.8 }}
                                    >
                                        <h2 className="font-serif text-5xl text-primary mb-4 tracking-tight">Ecosystem Explored</h2>
                                        <p className="text-text-secondary font-light mb-16 text-lg max-w-lg mx-auto">
                                            You've seen all potential connections matching your current parameters. How would you like to proceed?
                                        </p>
                                    </motion.div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                                        {/* Option 1: Refresh */}
                                        <motion.div 
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.8, delay: 0.1 }}
                                            className="group flex flex-col items-center text-center p-10 bg-surface border border-divider hover:border-primary/40 hover:bg-soft-surface transition-all duration-500 rounded-3xl cursor-pointer"
                                            onClick={() => dispatch(fetchMatches(10))}
                                        >
                                            <div className="w-14 h-14 rounded-full border border-divider bg-background shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-md transition-all duration-500 text-primary">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                                </svg>
                                            </div>
                                            <h3 className="font-serif text-2xl text-primary mb-3">Await the New</h3>
                                            <p className="text-sm text-text-secondary font-light mb-8 opacity-80 flex-grow leading-relaxed">
                                                Refresh your feed to discover if any new faces have stepped into your discovery ecosystem.
                                            </p>
                                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-primary border border-primary/20 px-4 py-2 rounded-full group-hover:bg-primary group-hover:text-background transition-colors duration-300">
                                                Refresh Feed
                                            </span>
                                        </motion.div>

                                        {/* Option 2: Second Look */}
                                        <motion.div 
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.8, delay: 0.2 }}
                                            className="group flex flex-col items-center text-center p-10 bg-surface border border-divider hover:border-primary/40 hover:bg-soft-surface transition-all duration-500 rounded-3xl cursor-pointer"
                                            onClick={() => {
                                                setIsSecondLookMode(true);
                                                dispatch(fetchSecondLookMatches());
                                            }}
                                        >
                                            <div className="w-14 h-14 rounded-full border border-divider bg-background shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-md transition-all duration-500 text-primary">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                            </div>
                                            <h3 className="font-serif text-2xl text-primary mb-3">Second Look</h3>
                                            <p className="text-sm text-text-secondary font-light mb-8 opacity-80 flex-grow leading-relaxed">
                                                In our tight-knit community, timings change. Revisit profiles you passed on over 24 hours ago.
                                            </p>
                                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-primary border border-primary/20 px-4 py-2 rounded-full group-hover:bg-primary group-hover:text-background transition-colors duration-300">
                                                Review Passes
                                            </span>
                                        </motion.div>
                                    </div>
                                </div>
                            )}

                            {isSecondLookMode && (
                                <>
                                    <h2 className="font-serif text-4xl text-primary mb-6">All Caught Up</h2>
                                    <p className="text-text-secondary font-light mb-10 max-w-md mx-auto leading-relaxed">
                                        You've reviewed your second look candidates.
                                    </p>
                                    <button
                                        onClick={() => setIsSecondLookMode(false)}
                                        className="px-8 py-4 border border-divider text-text-secondary text-sm uppercase tracking-widest font-bold hover:bg-soft-surface hover:border-text transition-all duration-300"
                                    >
                                        Return to Standard Feed
                                    </button>
                                </>
                            )}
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
