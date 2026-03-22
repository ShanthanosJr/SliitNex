import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useSoulSync } from '../../hooks/useSoulSync';
import { fetchMatches, removeProfileFromFeed, triggerRefresh, fetchConnections, clearRefreshFlag, updateFilters } from '../../redux/slices/soulSyncSlice';
import SoulSyncSearchBar from '../../components/soulsync/SoulSyncSearchBar';
import SoulSyncFilterDrawer from '../../components/soulsync/SoulSyncFilterDrawer';

const SwipeFeedPage = () => {
    const dispatch = useDispatch();
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();

    // Global State
    const { feed: stack, loadingFeed: loading, needsRefresh, filters } = useSelector(state => state.soulSync);
    const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

    useEffect(() => {
        if (stack.length === 0 || needsRefresh) {
            dispatch(fetchMatches(10));
        }
        // eslint-disable-next-line
    }, [needsRefresh]);

    const handleStartChat = (profileId) => {
        navigate(`/soulsync/chat?userId=${profileId}`);
    };

    const handleSearch = (query) => {
        dispatch(updateFilters({ searchQuery: query }));
    };

    const handleFiltersChange = (newFilters) => {
        dispatch(updateFilters(newFilters));
    };

    const handleApplyFilters = () => {
        dispatch(fetchMatches(10));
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
        dispatch(fetchMatches(10));
    };

    const handleSwipeAction = async (direction, profileId) => {
        const action = direction === 'right' ? 'like' : 'pass';

        // Optimistic UI Removal
        dispatch(removeProfileFromFeed(profileId));

        try {
            const res = await apiCall('/swipe', 'POST', { targetUserId: profileId, action });
            
            // Set refresh flag and fetch connections to update UI
            dispatch(triggerRefresh());
            dispatch(fetchConnections());
            
            if (res.isMatch) {
                alert("It's a Mutual Connection!");
            }
        } catch (err) {
            console.error('Swipe error:', err);
        }

        // If stack running low, refetch strictly
        if (stack.length <= 3) {
            dispatch(fetchMatches(10));
        }
    };

    const handleSaveAction = async (profileId) => {
        try {
            const res = await apiCall('/save', 'POST', { targetUserId: profileId });
            if (res.isSaved) {
                alert("Profile Bookmarked!");
            } else {
                alert("Profile removed from Bookmarks.");
            }
            // Set refresh flag and fetch connections to update UI
            dispatch(triggerRefresh());
            dispatch(fetchConnections());
        } catch (err) {
            console.error('Save error:', err);
        }
    };

    if (loading && stack.length === 0) {
        return <div className="theme-soulsync min-h-screen bg-background flex items-center justify-center font-serif text-primary text-2xl animate-pulse">Curating your ecosystem...</div>;
    }

    return (
        <div className="theme-soulsync min-h-screen bg-background text-text font-sans p-4 sm:p-6 md:p-8 pb-32 overflow-y-auto">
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

                {/* Search and Filter Controls - Fixed spacing */}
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

                {/* Card Area - Centered and properly sized */}
                <div className="relative w-full min-h-[700px] mb-24 flex justify-center items-center">
                    <AnimatePresence>
                        {stack.map((match, index) => {
                            const isTop = index === 0;
                            const { profile, score } = match;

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
                                        onDragEnd={(e, { offset, velocity }) => {
                                            const swipeThreshold = 100;
                                            if (offset.x > swipeThreshold) {
                                                handleSwipeAction('right', profile._id);
                                            } else if (offset.x < -swipeThreshold) {
                                                handleSwipeAction('left', profile._id);
                                            }
                                        }}
                                        whileDrag={{ scale: 1.05 }}
                                    >
                                        {/* Image Section with proper spacing */}
                                        <div className="h-[400px] bg-soft-surface relative select-none">
                                            {profile.profilePictures && profile.profilePictures.length > 0 ? (
                                                <img src={profile.profilePictures[0]} alt="Profile" className="w-full h-full object-cover pointer-events-none" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-6xl text-text-muted select-none pointer-events-none">{profile.incognitoAvatar || '✨'}</div>
                                            )}

                                            <div className="absolute top-3 left-3 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-divider shadow-sm">
                                                <span className="text-[10px] font-bold tracking-widest uppercase text-primary">Compatibility: {score}%</span>
                                            </div>

                                            <div className="absolute top-3 right-3 bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-divider shadow-sm">
                                                <span className="text-[10px] font-bold tracking-widest uppercase text-text-secondary">Trust: {profile.trustScore || 50}</span>
                                            </div>
                                        </div>

                                        {/* Content Section with proper padding */}
                                        <div className="p-6" onClick={() => handleStartChat(profile._id)} style={{ cursor: 'pointer' }}>
                                            <div className="flex justify-between items-start mb-4">
                                                <div className="flex-1">
                                                    <h2 className="font-serif text-2xl text-primary mb-1">{profile.firstName} {profile.lastName}</h2>
                                                    <p className="text-xs font-light text-text-secondary uppercase tracking-wide">{profile.year ? `Year ${profile.year}` : ''}{profile.relationshipGoals && ` • ${profile.relationshipGoals}`}</p>
                                                </div>
                                            </div>

                                            <p className="text-text-secondary font-light leading-relaxed mb-5 line-clamp-2 text-sm">
                                                {profile.bio || "No biography provided. Discover more by connecting."}
                                            </p>

                                            {/* Tags with better spacing */}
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

                    {/* Action Buttons - Properly positioned with more space from card */}
                    {stack.length > 0 && (
                        <div className="absolute bottom-[-120px] left-1/2 transform -translate-x-1/2 flex gap-8 z-50 pointer-events-auto">
                            <button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSwipeAction('left', stack[0].profile._id); }}
                                className="w-16 h-16 rounded-full border-2 border-divider bg-surface flex items-center justify-center text-2xl text-text-muted hover:bg-soft-surface hover:text-primary hover:border-primary hover:shadow-lg transition-all duration-300"
                                title="Pass"
                            >
                                ✕
                            </button>
                            <button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSaveAction(stack[0].profile._id); }}
                                className="w-12 h-12 rounded-full border-2 border-divider bg-surface flex items-center justify-center text-xl text-[#B89F8B] hover:bg-soft-surface hover:text-primary hover:border-primary hover:shadow-lg transition-all duration-300 self-center"
                                title="Bookmark Profile"
                            >
                                🔖
                            </button>
                            <button
                                onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSwipeAction('right', stack[0].profile._id); }}
                                className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/80 text-background flex items-center justify-center text-2xl hover:scale-110 hover:shadow-xl transition-all duration-300"
                                title="Like"
                            >
                                ❤
                            </button>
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
