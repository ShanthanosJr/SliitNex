import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';

const ConversationList = ({ conversations, activeConversationId, onSelectConversation, suggestedProfiles = [], onStartChatFromSuggestion, onRefresh }) => {
    const { user } = useSelector((state) => state.auth);
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();
    const [openMenuId, setOpenMenuId] = useState(null);

    const handleAction = async (id, action) => {
        setOpenMenuId(null);
        try {
            if (action === 'pin') {
                await apiCall(`/conversations/${id}/pin`, 'PATCH');
            } else if (action === 'favorite') {
                await apiCall(`/conversations/${id}/favorite`, 'PATCH');
            } else if (action === 'delete') {
                if (window.confirm('Are you sure you want to delete this chat?')) {
                    await apiCall(`/conversations/${id}`, 'DELETE');
                } else {
                    return;
                }
            }
            if (onRefresh) onRefresh();
        } catch (err) {
            console.error(`Failed to ${action} conversation`, err);
        }
    };

    const formatTimeAgo = (date) => {
        const now = new Date();
        const diff = now - new Date(date);
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return new Date(date).toLocaleDateString();
    };

    const getInitials = (name) => {
        if (!name) return '?';
        const parts = name.split(' ');
        if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
        return parts[0][0].toUpperCase();
    };

    const getAvatarColor = (name) => {
        if (!name) return 'bg-primary/10';
        const colors = [
            'bg-blue-100 text-blue-600',
            'bg-purple-100 text-purple-600',
            'bg-emerald-100 text-emerald-600',
            'bg-rose-100 text-rose-600',
            'bg-amber-100 text-amber-600',
            'bg-indigo-100 text-indigo-600'
        ];
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    };

    const hasConversations = conversations && conversations.length > 0;
    const hasSuggestions = suggestedProfiles && suggestedProfiles.length > 0;

    if (!hasConversations && !hasSuggestions) {
        return <p className="opacity-50 font-serif text-xl italic text-center mt-10">No active chats yet.</p>;
    }

    return (
        <div className="flex flex-col h-full">
            {/* Active Conversations */}
            {hasConversations && conversations.map(conv => {
                const isActive = activeConversationId === conv._id;
                const conversationType = conv.type || 'private';
                const displayName = conv.displayName || (conversationType === 'private' ? 'New Contact' : 'Unnamed Group');
                
                const isUrl = conv.displayAvatar && (conv.displayAvatar.startsWith('http') || conv.displayAvatar.startsWith('/') || conv.displayAvatar.startsWith('data:image'));
                const initials = getInitials(displayName);
                const avatarColor = getAvatarColor(displayName);

                return (
                    <div
                        key={conv._id}
                        className={`group relative cursor-pointer p-6 border-b border-divider transition-all duration-300 flex items-center space-x-4 ${isActive ? 'bg-surface border-l-4 border-l-primary' : 'hover:bg-surface/50 border-l-4 border-l-transparent'}`}
                    >
                        <div className="flex-1 flex items-center space-x-4" onClick={() => onSelectConversation(conv._id)}>
                            <div className="shrink-0 relative">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-serif shadow-sm overflow-hidden ${isUrl ? 'bg-surface' : avatarColor}`}>
                                    {isUrl ? (
                                        <img src={conv.displayAvatar} alt="avatar" className="w-full h-full object-cover rounded-full" />
                                    ) : (
                                        <span className="text-lg font-bold tracking-tighter">{conv.displayAvatar && !conv.displayAvatar.startsWith('http') ? conv.displayAvatar : initials}</span>
                                    )}
                                </div>
                                {conv.unreadCount > 0 && (
                                    <div className="absolute -top-1.5 -right-1.5 bg-primary text-background text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md z-20 border-2 border-background">
                                        {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <p className="font-serif text-lg text-text truncate leading-tight">{displayName}</p>
                                        {conv.type !== 'private' && (
                                            <span className="text-[10px] bg-primary/10 text-primary px-1 rounded uppercase tracking-tighter font-bold">
                                                {conv.type}
                                            </span>
                                        )}
                                        {conv.isPinned && (
                                            <span className="text-primary text-xs" title="Pinned">📌</span>
                                        )}
                                        {conv.isFavorite && (
                                            <span className="text-accent text-xs" title="Favorite">❤️</span>
                                        )}
                                    </div>
                                    <span className="text-[10px] text-text-muted font-light">{formatTimeAgo(conv.lastUpdated)}</span>
                                </div>
                                <p className="text-xs font-light text-text-secondary truncate mt-1">{conv.lastMessage || 'Start a conversation...'}</p>
                            </div>
                        </div>

                        {/* Hamburger Menu */}
                        <div className="relative z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenMenuId(openMenuId === conv._id ? null : conv._id);
                                }}
                                className="p-2 hover:bg-soft-surface rounded-full text-text-muted hover:text-primary transition-colors"
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
                                </svg>
                            </button>

                            {openMenuId === conv._id && (
                                <div className="absolute right-0 mt-2 w-48 bg-surface border border-divider rounded-xl shadow-strong py-2 animate-scale-in">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleAction(conv._id, 'pin'); }}
                                        className="w-full text-left px-4 py-2 text-sm hover:bg-soft-surface transition-colors flex items-center gap-2"
                                    >
                                        <span>{conv.isPinned ? '📌 Unpin Chat' : '📌 Pin Chat'}</span>
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleAction(conv._id, 'favorite'); }}
                                        className="w-full text-left px-4 py-2 text-sm hover:bg-soft-surface transition-colors flex items-center gap-2"
                                    >
                                        <span>{conv.isFavorite ? '❤️ Remove Favorite' : '❤️ Add to Favorites'}</span>
                                    </button>
                                    <div className="border-t border-divider my-1"></div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleAction(conv._id, 'delete'); }}
                                        className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-red-500 transition-colors flex items-center gap-2"
                                    >
                                        <span>🗑️ Delete Chat</span>
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}

            {/* Suggested Profiles when no conversations */}
            {!hasConversations && hasSuggestions && (
                <>
                    <div className="p-4 border-b border-divider bg-soft-surface/50">
                        <p className="text-xs font-bold uppercase tracking-widest text-text-muted">Suggested for You</p>
                    </div>
                    {suggestedProfiles.map(profile => (
                        <div
                            key={profile._id}
                            onClick={() => onStartChatFromSuggestion(profile._id)}
                            className="cursor-pointer p-6 border-b border-divider transition-all duration-300 flex items-center space-x-4 hover:bg-surface/50 border-l-4 border-l-transparent"
                        >
                            <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center font-serif text-2xl text-primary shrink-0 overflow-hidden shadow-sm relative">
                                {profile.profilePicture ? (
                                    <img src={profile.profilePicture} alt="avatar" className="w-full h-full object-cover" />
                                ) : (
                                    profile.firstName?.[0] || '👤'
                                )}
                                <div className="absolute -bottom-1 -right-1 bg-primary text-background text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                                    {profile.compatibility || 0}%
                                </div>
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="font-serif text-lg text-text truncate leading-tight">{profile.firstName} {profile.lastName}</p>
                                <p className="text-xs font-light text-text-secondary truncate mt-1">
                                    {profile.relationshipGoals || 'Networking'} • {profile.year ? `Year ${profile.year}` : ''}
                                </p>
                            </div>
                            <div className="text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-xl">&rarr;</span>
                            </div>
                        </div>
                    ))}
                </>
            )}
        </div>
    );
};

export default ConversationList;
