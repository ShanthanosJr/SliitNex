import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useSoulSync } from '../../hooks/useSoulSync';
import { setCredentials } from '../../redux/slices/authSlice';

const SoulSyncHomePage = () => {
    const { user, token } = useSelector(state => state.auth);
    const { apiCall, loading } = useSoulSync();
    const dispatch = useDispatch();

    const [isIncognito, setIsIncognito] = useState(user?.isIncognito || false);

    const toggleIncognito = async () => {
        try {
            const data = await apiCall('/incognito', 'PATCH', { isIncognito: !isIncognito });
            setIsIncognito(data.profile.isIncognito);
            // Update auth store
            dispatch(setCredentials({ user: data.profile, token }));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 animate-fade-in">
            <Link to="/" className="text-primary hover:underline font-bold mb-6 inline-block">&larr; Back to Dashboard</Link>

            <div className="bg-surface rounded-xl p-8 border border-border shadow-xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 border-b border-border pb-6">
                    <div>
                        <h1 className="text-4xl font-black text-accent mb-2 tracking-tight">🤝 Soul-Sync Hub</h1>
                        <p className="opacity-80 text-lg">Discover connections, share vibes, build relationships safely.</p>
                    </div>

                    <button
                        onClick={toggleIncognito}
                        disabled={loading}
                        className={`mt-6 md:mt-0 px-6 py-3 font-bold rounded flex items-center space-x-3 transition-colors ${isIncognito ? 'bg-primary text-background' : 'bg-background hover:bg-hover border border-border text-text'}`}
                    >
                        <span className="text-xl">{isIncognito ? '🕵️‍♂️' : '👁️'}</span>
                        <span>{isIncognito ? 'Incognito Mode On' : 'Go Incognito'}</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link to="/soulsync/matches" className="group bg-background border border-border rounded-xl p-6 hover:border-primary transition-colors flex flex-col items-center text-center">
                        <span className="text-5xl mb-4 group-hover:scale-110 transition-transform">✨</span>
                        <h2 className="text-xl font-bold mb-2 text-primary">Find Matches</h2>
                        <p className="text-sm opacity-70">Browse suggested connections based on mutual interests and goals.</p>
                    </Link>

                    <Link to="/soulsync/chat" className="group bg-background border border-border rounded-xl p-6 hover:border-accent transition-colors flex flex-col items-center text-center">
                        <span className="text-5xl mb-4 group-hover:scale-110 transition-transform">💬</span>
                        <h2 className="text-xl font-bold mb-2 text-accent">Open Chats</h2>
                        <p className="text-sm opacity-70">Jump into your real-time secure conversations.</p>
                    </Link>

                    <Link to="/soulsync/profile" className="group bg-background border border-border rounded-xl p-6 hover:border-text transition-colors flex flex-col items-center text-center">
                        <span className="text-5xl mb-4 group-hover:scale-110 transition-transform">⚙️</span>
                        <h2 className="text-xl font-bold mb-2">Edit Profile</h2>
                        <p className="text-sm opacity-70">Tweak your vibes, hobbies, and relationship goals.</p>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default SoulSyncHomePage;
