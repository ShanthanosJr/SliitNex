import React, { useState } from 'react';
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
        <div className="theme-soulsync bg-background text-text font-sans min-h-[calc(100vh-64px)] p-4 sm:p-8 md:p-12 mb-0 pb-20">
            <div className="max-w-6xl mx-auto animate-fade-in mt-4">
                {/* Minimal Header */}
                <div className="flex justify-between items-center mb-16 pb-4 border-b border-divider">
                    <Link to="/" className="text-sm font-bold tracking-widest uppercase opacity-60 hover:opacity-100 hover:text-primary transition-all duration-300">
                        &larr; Exit Hub
                    </Link>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={toggleIncognito}
                            disabled={loading}
                            className={`px-4 py-2 text-xs font-bold uppercase tracking-widest border transition-all duration-300 ${isIncognito ? 'bg-primary text-surface border-primary' : 'bg-transparent border-divider text-text hover:border-text'}`}
                        >
                            {isIncognito ? 'Incognito: On' : 'Go Incognito'}
                        </button>
                    </div>
                </div>

                {/* Hero Section */}
                <div className="mb-20 max-w-2xl">
                    <h1 className="font-serif text-5xl md:text-7xl font-normal leading-tight tracking-tight text-primary mb-6">
                        Curated Connections.
                    </h1>
                    <p className="text-lg md:text-xl font-light text-text-secondary leading-relaxed max-w-lg">
                        Discover genuine relationships, share your vibe, and build secure connections in a quiet, refined space.
                    </p>
                </div>

                {/* Feature Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <Link to="/soulsync/discover" className="group bg-surface flex flex-col justify-between p-8 min-h-[300px] border border-divider hover:border-transparent transition-all duration-500 hover:-translate-y-2 hover:shadow-strong">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-6 block">01 &mdash; Discovery</span>
                            <h2 className="font-serif text-3xl text-primary mb-4 group-hover:text-black transition-colors">Find Matches</h2>
                            <p className="text-sm text-text-secondary leading-relaxed font-light">
                                Swipe through a curated stack of suggested ecosystem peers.
                            </p>
                        </div>
                        <div className="mt-8 text-xs uppercase tracking-widest border-b border-divider pb-1 w-max group-hover:border-primary transition-colors text-text-muted">
                            Start Swiping &rarr;
                        </div>
                    </Link>

                    <Link to="/soulsync/connections" className="group bg-soft-surface flex flex-col justify-between p-8 min-h-[300px] border border-divider hover:border-transparent transition-all duration-500 hover:-translate-y-2 hover:shadow-strong lg:translate-y-6">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-6 block">02 &mdash; Network</span>
                            <h2 className="font-serif text-3xl text-primary mb-4 group-hover:text-black transition-colors">Connections</h2>
                            <p className="text-sm text-text-secondary leading-relaxed font-light">
                                Manage your accepted matches, pending requests, and bookmarks.
                            </p>
                        </div>
                        <div className="mt-8 text-xs uppercase tracking-widest border-b border-divider pb-1 w-max group-hover:border-primary transition-colors text-text-muted">
                            View Base &rarr;
                        </div>
                    </Link>

                    <Link to="/soulsync/chat" className="group bg-surface flex flex-col justify-between p-8 min-h-[300px] border border-divider hover:border-transparent transition-all duration-500 hover:-translate-y-2 hover:shadow-strong lg:translate-y-12">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-6 block">03 &mdash; Connect</span>
                            <h2 className="font-serif text-3xl text-primary mb-4 group-hover:text-black transition-colors">Open Chats</h2>
                            <p className="text-sm text-text-secondary leading-relaxed font-light">
                                Engage in meaningful, secure conversations in a private aesthetic environment.
                            </p>
                        </div>
                        <div className="mt-8 text-xs uppercase tracking-widest border-b border-divider pb-1 w-max group-hover:border-primary transition-colors text-text-muted">
                            View Messages &rarr;
                        </div>
                    </Link>

                    <Link to="/soulsync/profile" className="group bg-soft-surface flex flex-col justify-between p-8 min-h-[300px] border border-divider hover:border-transparent transition-all duration-500 hover:-translate-y-2 hover:shadow-strong lg:translate-y-16">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-6 block">04 &mdash; Persona</span>
                            <h2 className="font-serif text-3xl text-primary mb-4 group-hover:text-black transition-colors">Your Identity</h2>
                            <p className="text-sm text-text-secondary leading-relaxed font-light">
                                Refine your digital presence. Update your aesthetic, hobbies, and the goals you seek.
                            </p>
                        </div>
                        <div className="mt-8 text-sm border-b border-divider pb-1 w-max group-hover:border-primary transition-colors">
                            Update Details &rarr;
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default SoulSyncHomePage;
