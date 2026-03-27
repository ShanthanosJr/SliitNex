import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useSoulSync } from '../../hooks/useSoulSync';
import { fetchConnections, updateFilters, triggerRefresh } from '../../redux/slices/soulSyncSlice';
import SoulSyncSearchBar from '../../components/soulsync/SoulSyncSearchBar';

const ConnectionListPage = () => {
    const dispatch = useDispatch();
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();

    const { connections, loadingConnections: loading, needsRefresh, filters } = useSelector(state => state.soulSync);
    const { user } = useSelector(state => state.auth);
    const [activeTab, setActiveTab] = useState('accepted'); // accepted | pending | saved | groups | communities

    useEffect(() => {
        if (needsRefresh || (connections.accepted.length === 0 && connections.pending.length === 0 && connections.saved.length === 0 && connections.groups.length === 0 && connections.communities.length === 0)) {
            dispatch(fetchConnections());
        }
        // eslint-disable-next-line
    }, [needsRefresh]);

    const [showCreateGroup, setShowCreateGroup] = useState(false);
    const [groupName, setGroupName] = useState('');
    const [selectedMembers, setSelectedMembers] = useState([]);
    const [processingId, setProcessingId] = useState(null);

    const handleChat = (id) => navigate(`/soulsync/chat?userId=${id}`);

    const handleProfileClick = (id) => navigate(`/soulsync/profile/view/${id}`);

    const handleAccept = async (id) => {
        if (processingId) return;
        setProcessingId(id);
        try {
            const res = await apiCall('/swipe', 'POST', { targetUserId: id, action: 'like' });
            if (res.success) {
                dispatch(triggerRefresh());
            }
        } catch (err) {
            console.error('Accept error:', err);
        } finally {
            setProcessingId(null);
        }
    };

    const handleDecline = async (id) => {
        if (processingId) return;
        if (window.confirm('Are you sure you want to decline this connection request?')) {
            setProcessingId(id);
            try {
                const res = await apiCall('/decline-connection', 'POST', { targetUserId: id });
                if (res.success) {
                    dispatch(triggerRefresh());
                }
            } catch (err) {
                console.error('Decline error:', err);
            } finally {
                setProcessingId(null);
            }
        }
    };

    const handleUnconnect = async (id) => {
        if (window.confirm('Are you sure you want to unconnect with this user?')) {
            try {
                const res = await apiCall('/unconnect', 'POST', { targetUserId: id });
                if (res.success) dispatch(triggerRefresh());
            } catch (err) { console.error('Unconnect error:', err); }
        }
    };

    const handleRemoveBookmark = async (id) => {
        try {
            const res = await apiCall('/save', 'POST', { targetUserId: id });
            if (res.success) dispatch(triggerRefresh());
        } catch (err) { console.error('Remove bookmark error:', err); }
    };

    const handleCreateGroup = async () => {
        if (!groupName || selectedMembers.length === 0) return;
        try {
            const res = await apiCall('/groups', 'POST', { name: groupName, members: selectedMembers });
            if (res.success) {
                setShowCreateGroup(false);
                setGroupName('');
                setSelectedMembers([]);
                dispatch(triggerRefresh());
            }
        } catch (err) { console.error('Group creation error:', err); }
    };

    const handleJoinCommunity = async (id) => {
        try {
            const res = await apiCall(`/communities/${id}/join`, 'POST');
            if (res.success) dispatch(triggerRefresh());
        } catch (err) { console.error('Join community error:', err); }
    };

    const handleSearch = (query) => {
        dispatch(updateFilters({ searchQuery: query }));
    };

    const renderList = (list, type = 'user') => {
        if (loading && (!list || list.length === 0)) return <div className="animate-pulse text-text-muted">Loading network...</div>;
        if (!list || list.length === 0) return <div className="text-text-muted font-light">No items found in this category.</div>;

        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {list.map(item => (
                    <div key={item._id} className="group bg-surface border border-divider hover:border-text transition-colors duration-500 overflow-hidden flex flex-col cursor-pointer" onClick={() => type === 'user' && handleProfileClick(item._id)}>
                        <div className="h-48 bg-soft-surface relative border-b border-divider">
                            {type === 'user' ? (
                                item.profilePicture ? (
                                    <img src={item.profilePicture} alt="Profile" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-5xl">{item.incognitoAvatar || '✨'}</div>
                                )
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-6xl">{item.avatar || (type === 'group' ? '👥' : '🏛️')}</div>
                            )}
                            
                            {type === 'user' && (
                                <div className="absolute bottom-4 left-4 bg-background/90 px-2 py-1 flex items-center gap-2 border border-divider">
                                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                                    <span className="text-[10px] font-bold tracking-widest uppercase text-text-secondary">T-Score: {item.trustScore || 50}</span>
                                </div>
                            )}
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                            <h3 className="font-serif text-2xl text-primary mb-1">{type === 'user' ? `${item.firstName} ${item.lastName}` : item.name}</h3>
                            <span className="text-xs uppercase tracking-widest text-text-muted mb-2">
                                {type === 'user' ? (item.year ? `Year ${item.year}` : 'Student') : `${item.members?.length || 0} members`}
                            </span>
                            {item.description && <p className="text-xs text-text-secondary line-clamp-2 mt-2">{item.description}</p>}

                            <div className="mt-auto pt-4 flex gap-4">
                                {type === 'user' && activeTab === 'accepted' && (
                                    <>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleChat(item._id); }}
                                            className="flex-1 text-center py-2 bg-primary text-background text-[10px] font-bold tracking-widest uppercase hover:bg-text transition-colors"
                                        >
                                            Message
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleUnconnect(item._id); }}
                                            className="px-4 text-center py-2 border border-red-200 text-red-500 text-[10px] font-bold tracking-widest uppercase hover:bg-red-50 transition-colors"
                                            title="Unconnect"
                                        >
                                            Unconnect
                                        </button>
                                    </>
                                )}
                                {type === 'user' && activeTab === 'pending' && (
                                    <div className="flex-1 flex gap-2">
                                        <button
                                            disabled={processingId === item._id}
                                            onClick={(e) => { e.stopPropagation(); handleAccept(item._id); }}
                                            className="flex-1 text-center py-2 bg-primary text-background text-[10px] font-bold tracking-widest uppercase hover:shadow-strong transition-all disabled:opacity-50"
                                        >
                                            {processingId === item._id ? 'Processing...' : 'Accept Match'}
                                        </button>
                                        <button
                                            disabled={processingId === item._id}
                                            onClick={(e) => { e.stopPropagation(); handleDecline(item._id); }}
                                            className="px-4 text-center py-2 border border-divider text-text-muted text-[10px] font-bold tracking-widest uppercase hover:text-red-500 hover:border-red-200 transition-colors disabled:opacity-50"
                                        >
                                            Decline
                                        </button>
                                    </div>
                                )}
                                {type === 'user' && activeTab === 'saved' && (
                                    <>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleChat(item._id); }}
                                            className="flex-1 text-center py-2 bg-primary text-background text-[10px] font-bold tracking-widest uppercase hover:bg-text transition-colors"
                                        >
                                            Message
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleRemoveBookmark(item._id); }}
                                            className="px-4 text-center py-2 border border-divider text-text-muted text-[10px] font-bold tracking-widest uppercase hover:text-red-500 hover:border-red-200 transition-colors"
                                            title="Remove Bookmark"
                                        >
                                            Remove
                                        </button>
                                    </>
                                )}
                                {type !== 'user' && (
                                    <button
                                        onClick={(e) => { 
                                            e.stopPropagation(); 
                                            const isMember = item.members?.some(m => m._id === user?._id || m === user?._id);
                                            if (type === 'community' && !isMember) {
                                                handleJoinCommunity(item._id);
                                            } else {
                                                // Handle entering group/community chat
                                                navigate(`/soulsync/chat?${type}Id=${item._id}`);
                                            }
                                        }}
                                        className="flex-1 text-center py-2 bg-primary text-background text-[10px] font-bold tracking-widest uppercase hover:bg-text transition-colors"
                                    >
                                        {type === 'community' && !item.members?.some(m => m._id === user?._id || m === user?._id) ? 'Join Community' : `Enter ${type === 'group' ? 'Group' : 'Community'}`}
                                    </button>
                                )}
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

                {/* Search Bar */}
                <div className="mb-8">
                    <SoulSyncSearchBar onSearch={handleSearch} placeholder="Search your connections..." />
                </div>

                <div className="flex flex-wrap gap-8 mb-12 border-b border-divider/50 pb-4">
                    <button
                        onClick={() => setActiveTab('accepted')}
                        className={`text-xs font-bold tracking-widest uppercase transition-colors pb-4 border-b-2 ${activeTab === 'accepted' ? 'text-primary border-primary' : 'text-text-muted border-transparent hover:text-text'}`}
                    >
                        Mutual ({connections.accepted.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`text-xs font-bold tracking-widest uppercase transition-colors pb-4 border-b-2 ${activeTab === 'pending' ? 'text-primary border-primary' : 'text-text-muted border-transparent hover:text-text'}`}
                    >
                        Pending ({connections.pending.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('saved')}
                        className={`text-xs font-bold tracking-widest uppercase transition-colors pb-4 border-b-2 ${activeTab === 'saved' ? 'text-primary border-primary' : 'text-text-muted border-transparent hover:text-text'}`}
                    >
                        Bookmarks ({connections.saved.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('groups')}
                        className={`text-xs font-bold tracking-widest uppercase transition-colors pb-4 border-b-2 ${activeTab === 'groups' ? 'text-primary border-primary' : 'text-text-muted border-transparent hover:text-text'}`}
                    >
                        Groups ({connections.groups?.length || 0})
                    </button>
                    <button
                        onClick={() => setActiveTab('communities')}
                        className={`text-xs font-bold tracking-widest uppercase transition-colors pb-4 border-b-2 ${activeTab === 'communities' ? 'text-primary border-primary' : 'text-text-muted border-transparent hover:text-text'}`}
                    >
                        Communities ({connections.communities?.length || 0})
                    </button>

                    {activeTab === 'groups' && (
                        <button 
                            onClick={() => setShowCreateGroup(true)}
                            className="ml-auto text-xs font-bold tracking-widest uppercase bg-primary text-background px-4 py-2 hover:shadow-strong transition-all"
                        >
                            + Create Group
                        </button>
                    )}
                </div>

                {activeTab === 'accepted' && renderList(connections.accepted)}
                {activeTab === 'pending' && renderList(connections.pending)}
                {activeTab === 'saved' && renderList(connections.saved)}
                {activeTab === 'groups' && renderList(connections.groups, 'group')}
                {activeTab === 'communities' && renderList(connections.communities, 'community')}

                {/* Create Group Modal */}
                {showCreateGroup && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
                        <div className="bg-surface border border-divider w-full max-w-lg p-8 shadow-strong animate-scale-in">
                            <div className="flex justify-between items-center mb-8 pb-4 border-b border-divider">
                                <h2 className="font-serif text-3xl text-primary">Form a Group.</h2>
                                <button onClick={() => setShowCreateGroup(false)} className="text-text-muted hover:text-text">✕</button>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2 block">Group Name</label>
                                    <input 
                                        type="text" 
                                        value={groupName}
                                        onChange={(e) => setGroupName(e.target.value)}
                                        placeholder="E.g., Web Dev Squad"
                                        className="w-full bg-transparent border-b border-divider py-3 focus:outline-none focus:border-primary text-text font-light"
                                    />
                                </div>

                                <div>
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-4 block">Select Mutuals ({selectedMembers.length})</label>
                                    <div className="max-h-60 overflow-y-auto pr-2 space-y-2">
                                        {connections.accepted.map(user => (
                                            <div 
                                                key={user._id}
                                                onClick={() => {
                                                    if (selectedMembers.includes(user._id)) {
                                                        setSelectedMembers(selectedMembers.filter(id => id !== user._id));
                                                    } else {
                                                        setSelectedMembers([...selectedMembers, user._id]);
                                                    }
                                                }}
                                                className={`p-3 flex items-center gap-4 cursor-pointer border transition-colors ${selectedMembers.includes(user._id) ? 'border-primary bg-primary/5' : 'border-divider hover:border-text-muted'}`}
                                            >
                                                <div className="w-8 h-8 rounded-full bg-soft-surface flex items-center justify-center font-serif text-sm text-primary overflow-hidden">
                                                    {user.profilePicture ? <img src={user.profilePicture} className="w-full h-full object-cover" /> : user.firstName[0]}
                                                </div>
                                                <span className="text-sm font-light">{user.firstName} {user.lastName}</span>
                                                {selectedMembers.includes(user._id) && <span className="ml-auto text-primary">✓</span>}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-10 pt-6 border-t border-divider flex gap-4">
                                <button 
                                    onClick={() => setShowCreateGroup(false)}
                                    className="flex-1 py-3 border border-divider text-[10px] font-bold uppercase tracking-widest hover:border-text transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    disabled={!groupName || selectedMembers.length === 0}
                                    onClick={handleCreateGroup}
                                    className="flex-1 py-3 bg-primary text-background text-[10px] font-bold uppercase tracking-widest hover:shadow-strong transition-all disabled:opacity-50"
                                >
                                    Initialize Group
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConnectionListPage;
