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

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line
    }, [goalFilter]);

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

    const handleOpenChat = async (targetUserId) => {
        try {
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
        <div className="max-w-6xl mx-auto p-6 animate-fade-in">
            <Link to="/soulsync" className="text-primary hover:underline font-bold mb-6 inline-block">&larr; Back to Hub</Link>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
                <h1 className="text-3xl font-black">🔥 Suggested Matches</h1>

                <div className="flex items-center space-x-2 mt-4 md:mt-0">
                    <span className="text-sm font-bold opacity-70">Goal Filter:</span>
                    <select
                        value={goalFilter}
                        onChange={(e) => setGoalFilter(e.target.value)}
                        className="p-2 bg-surface border border-border rounded focus:outline-none"
                    >
                        <option value="any">Any Goal</option>
                        <option value="friends">Friends</option>
                        <option value="study partner">Study Partner</option>
                        <option value="networking">Networking</option>
                        <option value="relationship">Relationship</option>
                    </select>
                </div>
            </div>

            {loading && matches.length === 0 ? (
                <div className="text-center py-20 opacity-50 font-bold">Scanning for connections...</div>
            ) : matches.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                <div className="text-center py-20 bg-surface rounded-xl border border-border">
                    <p className="text-xl font-bold opacity-50">No matches found right now.</p>
                    <p className="opacity-40 mt-2 text-sm">Try adjusting your filters or editing your profile!</p>
                </div>
            )}
        </div>
    );
};

export default MatchesPage;
