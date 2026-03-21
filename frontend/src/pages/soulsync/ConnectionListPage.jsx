import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';

const ConnectionListPage = () => {
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();
    const [connections, setConnections] = useState({ accepted: [], pending: [], saved: [] });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('accepted'); // accepted | pending | saved

    useEffect(() => {
        fetchConnections();
        // eslint-disable-next-line
    }, []);

    const fetchConnections = async () => {
        try {
            setLoading(true);
            const data = await apiCall('/connections');
            if (data.success) {
                setConnections(data.connections);
            }
        } catch (err) {
            console.error('Failed to load connections:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleChat = (id) => navigate(`/soulsync/chat?userId=${id}`);
    
    const handleProfileClick = (id) => navigate(`/soulsync/profile/view/${id}`);

    const renderList = (list) => {
        if (loading) return <div className="animate-pulse text-text-muted">Loading network...</div>;
        if (list.length === 0) return <div className="text-text-muted font-light">No profiles found in this category.</div>;

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {list.map(user => (
                    <div key={user._id} className="group bg-surface border border-divider hover:border-text transition-colors duration-500 overflow-hidden flex flex-col cursor-pointer" onClick={() => handleProfileClick(user._id)}>
                        <div className="h-48 bg-soft-surface relative border-b border-divider">
                            {user.profilePicture ? (
                                <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-5xl">{user.incognitoAvatar || '✨'}</div>
                            )}
                            <div className="absolute bottom-4 left-4 bg-background/90 px-2 py-1 flex items-center gap-2 border border-divider">
                                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                                <span className="text-[10px] font-bold tracking-widest uppercase text-text-secondary">T-Score: {user.trustScore || 50}</span>
                            </div>
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                            <h3 className="font-serif text-2xl text-primary mb-1">{user.firstName} {user.lastName}</h3>
                            <span className="text-xs uppercase tracking-widest text-text-muted mb-4">{user.year ? `Year ${user.year}` : 'Student'}</span>
                            
                            <div className="mt-auto pt-4 flex gap-4">
                                {activeTab === 'accepted' && (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleChat(user._id); }} 
                                        className="flex-1 text-center py-2 bg-primary text-background text-[10px] font-bold tracking-widest uppercase hover:bg-text transition-colors"
                                    >
                                        Message
                                    </button>
                                )}
                                <button className="flex-1 text-center py-2 border border-divider text-text-secondary text-[10px] font-bold tracking-widest uppercase hover:border-text transition-colors">
                                    View
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div className="theme-soulsync min-h-[calc(100vh-73px)] bg-background text-text font-sans p-4 sm:p-8 md:p-12 pb-20">
            <div className="max-w-6xl mx-auto animate-fade-in mt-4">
                <header className="mb-12 pb-4 border-b border-divider flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                    <div>
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-2 block">Network</span>
                        <h1 className="font-serif text-4xl font-normal text-primary">Your Connections</h1>
                    </div>
                    <Link to="/soulsync" className="text-xs font-bold tracking-widest uppercase text-primary border-b border-primary pb-1 hover:text-text hover:border-text transition-colors">
                        Ecosystem Hub
                    </Link>
                </header>

                <div className="flex gap-8 mb-12 border-b border-divider/50 pb-4">
                    <button 
                        onClick={() => setActiveTab('accepted')} 
                        className={`text-xs font-bold tracking-widest uppercase transition-colors ${activeTab === 'accepted' ? 'text-primary' : 'text-text-muted hover:text-text'}`}
                    >
                        Mutual ({connections.accepted.length})
                    </button>
                    <button 
                        onClick={() => setActiveTab('pending')} 
                        className={`text-xs font-bold tracking-widest uppercase transition-colors ${activeTab === 'pending' ? 'text-primary' : 'text-text-muted hover:text-text'}`}
                    >
                        Pending ({connections.pending.length})
                    </button>
                    <button 
                        onClick={() => setActiveTab('saved')} 
                        className={`text-xs font-bold tracking-widest uppercase transition-colors ${activeTab === 'saved' ? 'text-primary' : 'text-text-muted hover:text-text'}`}
                    >
                        Bookmarks ({connections.saved.length})
                    </button>
                </div>

                {activeTab === 'accepted' && renderList(connections.accepted)}
                {activeTab === 'pending' && renderList(connections.pending)}
                {activeTab === 'saved' && renderList(connections.saved)}
            </div>
        </div>
    );
};

export default ConnectionListPage;
