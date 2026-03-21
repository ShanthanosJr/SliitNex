import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';
import MatchCard from '../../components/soulsync/MatchCard';

const MatchesPage = () => {
    const { apiCall, loading } = useSoulSync();
    const navigate = useNavigate();
    const [matches, setMatches] = useState([]);

    // Simple Filters
    const [goalFilter, setGoalFilter] = useState('any');

    const fetchData = async () => {
        try {
            let query = '?limit=20';
            if (goalFilter !== 'any') query += `&relationshipGoals=${goalFilter}`;

            const data = await apiCall(`/matches${query}`);
            setMatches(data.matches);
        } catch (err) {
            console.error('Failed to fetch matches:', err);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line
    }, [goalFilter]);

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
                        <h1 className="font-serif text-5xl md:text-6xl font-normal text-primary">Suggested Matches.</h1>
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
                        <p className="font-serif text-3xl text-primary mb-4">No matches found right now.</p>
                        <p className="text-text-secondary font-light">Try adjusting your filters or editing your profile to discover more connections.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MatchesPage;
