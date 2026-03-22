import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';
import { useDispatch, useSelector } from 'react-redux';
import { updateFilters } from '../../redux/slices/soulSyncSlice';
import MatchCard from '../../components/soulsync/MatchCard';
import SoulSyncSearchBar from '../../components/soulsync/SoulSyncSearchBar';
import SoulSyncFilterDrawer from '../../components/soulsync/SoulSyncFilterDrawer';

const MatchesPage = () => {
    const { apiCall, loading } = useSoulSync();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { filters } = useSelector(state => state.soulSync);
    
    const [matches, setMatches] = useState([]);
    const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

    // Simple Filters (keeping existing goal filter for backward compatibility)
    const [goalFilter, setGoalFilter] = useState('any');

    const fetchData = async () => {
        try {
            let query = '?limit=20';
            if (goalFilter !== 'any') query += `&relationshipGoals=${goalFilter}`;
            if (filters.searchQuery) query += `&name=${encodeURIComponent(filters.searchQuery)}`;
            if (filters.year.length > 0) query += `&year=${filters.year.join(',')}`;
            if (filters.semester) query += `&semester=${filters.semester}`;
            if (filters.relationshipGoals && filters.relationshipGoals !== 'any') query += `&relationshipGoals=${filters.relationshipGoals}`;
            if (filters.minTrustScore > 0) query += `&minTrustScore=${filters.minTrustScore}`;
            if (filters.interests.length > 0) query += `&interests=${filters.interests.join(',')}`;
            if (filters.vibeTags.length > 0) query += `&vibeTags=${filters.vibeTags.join(',')}`;

            const data = await apiCall(`/matches${query}`);
            setMatches(data.matches);
        } catch (err) {
            console.error('Failed to fetch matches:', err);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line
    }, [goalFilter, filters]);

    const handleOpenChat = async (targetUserId) => {
        try {
            // Implicitly "like" the profile so they are removed from future feeds and added to pending/accepted connections
            await apiCall('/swipe', 'POST', { targetUserId, action: 'like' });

            // Initiates a new conversation or retrieves existing
            const data = await apiCall('/conversations/message', 'POST', {
                receiverId: targetUserId,
                content: '👋 Hi! I started a chat from Discovery.'
            });
            // Redirect to Chat Page
            navigate(`/soulsync/chat/${data.conversationId}`);
        } catch (err) {
            console.error('Failed to open chat:', err);
        }
    };

    const handleSearch = (query) => {
        dispatch(updateFilters({ searchQuery: query }));
    };

    const handleFiltersChange = (newFilters) => {
        dispatch(updateFilters(newFilters));
    };

    const handleApplyFilters = () => {
        fetchData();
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
        setGoalFilter('any');
        fetchData();
    };

    return (
        <div className="theme-soulsync bg-background text-text font-sans min-h-[calc(100vh-64px)] p-4 sm:p-8 md:p-12 mb-0 pb-20">
            <div className="max-w-6xl mx-auto animate-fade-in mt-4">
                <div className="flex justify-between items-center mb-16 pb-4 border-b border-divider">
                    <Link to="/soulsync" className="text-sm font-bold tracking-widest uppercase opacity-60 hover:opacity-100 hover:text-primary transition-all duration-300">
                        &larr; Back to Hub
                    </Link>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-end mb-16 space-y-6 md:space-y-0">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-4 block">Discovery</span>
                        <h1 className="font-serif text-5xl md:text-6xl font-normal text-primary">
                            {filters.searchQuery ? 'Search Results.' : 'Suggested Matches.'}
                        </h1>
                        {filters.searchQuery && (
                            <p className="text-text-secondary font-light mt-2">
                                Searching for "{filters.searchQuery}"
                            </p>
                        )}
                    </div>

                    <div className="flex flex-col md:items-end">
                        <label className="text-xs font-bold tracking-widest uppercase text-text-muted mb-2 md:text-right">Goal Filter:</label>
                        <select
                            value={goalFilter}
                            onChange={(e) => setGoalFilter(e.target.value)}
                            className="bg-transparent border-b border-divider text-text-secondary focus:border-primary focus:outline-none py-1 pr-6 cursor-pointer font-serif italic text-xl transition-colors"
                        >
                            <option value="any">Any Connection</option>
                            <option value="friends">Friends</option>
                            <option value="study partner">Study Partner</option>
                            <option value="networking">Networking</option>
                            <option value="relationship">Relationship</option>
                        </select>
                    </div>
                </div>

                {/* Search and Filter Controls */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                    <SoulSyncSearchBar onSearch={handleSearch} />
                    <button
                        onClick={() => setIsFilterDrawerOpen(true)}
                        className="px-6 py-3 border border-divider text-text-secondary text-sm font-bold tracking-widest uppercase hover:border-text transition-colors flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        Refine
                    </button>
                </div>

                {loading && matches.length === 0 ? (
                    <div className="text-center py-32 font-serif text-2xl text-text-muted italic">Scanning for connections...</div>
                ) : matches.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                        {matches.map(({ profile, score, commonInterests }) => (
                            <MatchCard
                                key={profile._id}
                                profile={profile}
                                score={score}
                                commonInterests={commonInterests}
                                onOpenChat={handleOpenChat}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-32 bg-surface border border-divider">
                        <p className="font-serif text-3xl text-primary mb-4">
                            {filters.searchQuery ? 'No search results found.' : 'No matches found right now.'}
                        </p>
                        <p className="text-text-secondary font-light">
                            {filters.searchQuery 
                                ? 'Try broadening your search terms or clearing some filters to find more connections.' 
                                : 'Try adjusting your filters or editing your profile to discover more connections.'
                            }
                        </p>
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

export default MatchesPage;
