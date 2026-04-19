import React from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const rowVariants = {
    hidden: { opacity: 0, x: -16 },
    show:   (i) => ({
        opacity: 1,
        x: 0,
        transition: { duration: 0.38, ease: 'easeOut', delay: i * 0.07 },
    }),
};

const ConversationList = ({
    conversations,
    activeConversationId,
    onSelectConversation,
    suggestedProfiles = [],
    onStartChatFromSuggestion,
    onPinConversation,
    onFavoriteConversation,
    onDeleteConversation,
}) => {
    const { user }  = useSelector((state) => state.auth);
    const navigate  = useNavigate();
    const [openMenuId, setOpenMenuId] = React.useState(null);

    const toggleMenu = (e, id) => {
        e.stopPropagation();
        setOpenMenuId(openMenuId === id ? null : id);
    };

    React.useEffect(() => {
        const handleClickOutside = () => setOpenMenuId(null);
        window.addEventListener('click', handleClickOutside);
        return () => window.removeEventListener('click', handleClickOutside);
    }, []);

    const formatTimeAgo = (date) => {
        const now     = new Date();
        const diff    = now - new Date(date);
        const minutes = Math.floor(diff / 60000);
        const hours   = Math.floor(diff / 3600000);
        const days    = Math.floor(diff / 86400000);

        if (minutes < 1)  return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours   < 24) return `${hours}h ago`;
        if (days    <  7) return `${days}d ago`;
        return new Date(date).toLocaleDateString();
    };

    const hasConversations = conversations && conversations.length > 0;
    const hasSuggestions   = suggestedProfiles && suggestedProfiles.length > 0;

    if (!hasConversations && !hasSuggestions) {
        return (
            <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 0.5, y: 0 }}
                transition={{ duration: 0.4 }}
                className="font-serif text-xl italic text-center mt-10 text-text-muted px-6"
            >
                No active chats yet.
            </motion.p>
        );
    }

    return (
        <div className="flex flex-col h-full">
            {/* ── Active conversations ── */}
            <AnimatePresence initial={false}>
                {hasConversations && conversations.map((conv, i) => {
                    const isGroup = conv.type === 'group';
                    const isCommunity = conv.type === 'community';
                    const partner  = !isGroup && !isCommunity ? conv?.participants?.find(p => p && (p._id ? p._id : p) !== user?._id) || conv?.participants?.[0] : null;
                    const isActive = activeConversationId === conv._id;
                    const displayName = isGroup || isCommunity ? conv.name : (partner ? `${partner.firstName || 'User'} ${partner.lastName || ''}` : 'Unknown');

                    return (
                        <motion.div
                            key={conv._id}
                            custom={i}
                            variants={rowVariants}
                            initial="hidden"
                            animate="show"
                            exit={{ opacity: 0, x: -12, transition: { duration: 0.2 } }}
                            whileHover={{ backgroundColor: 'rgba(255,255,255,0.04)' }}
                            onClick={() => onSelectConversation(conv._id)}
                            className={`cursor-pointer p-6 border-b border-divider transition-all duration-200
                                flex items-center space-x-4
                                ${isActive
                                    ? 'bg-surface border-l-4 border-l-primary'
                                    : 'border-l-4 border-l-transparent'}`}
                        >
                            {/* Avatar */}
                            <div className="shrink-0 relative">
                                <motion.div
                                    whileHover={{ scale: 1.08 }}
                                    transition={{ type: 'spring', stiffness: 300 }}
                                    className="w-12 h-12 bg-surface rounded-full flex items-center justify-center
                                               font-serif text-2xl text-primary shadow-sm overflow-hidden"
                                >
                                     {isGroup || isCommunity ? (
                                        <span className="text-2xl">{conv.groupIcon || (isCommunity ? '🏛️' : '👥')}</span>
                                    ) : partner?.profilePicture ? (
                                        <img src={partner.profilePicture} alt="avatar" className="w-full h-full object-cover rounded-full" />
                                    ) : (
                                        partner?.firstName?.[0] || '?'
                                    )}
                                </motion.div>

                                {/* Unread badge */}
                                <AnimatePresence>
                                    {conv.unreadCount > 0 && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            exit={{ scale: 0 }}
                                            transition={{ type: 'spring', stiffness: 400 }}
                                            className="absolute -top-1 -right-1 bg-primary text-background text-[10px]
                                                       font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm"
                                        >
                                            {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {/* Text */}
                            <div className="flex-1 overflow-hidden">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center space-x-2 overflow-hidden">
                                        <p className="font-serif text-lg text-text truncate leading-tight">
                                            {displayName}
                                        </p>
                                        {(isGroup || isCommunity) && (
                                            <span className={`text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded border ${isCommunity ? 'border-primary text-primary' : 'border-text-muted text-text-muted'}`}>
                                                {conv.type}
                                            </span>
                                        )}
                                        {conv.isPinned && (
                                            <span className="text-primary" title="Pinned">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="17" x2="12" y2="22"></line><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.79-.9A2 2 0 0 1 15 10.76V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3v4.76a2 2 0 0 1-1.11 1.79l-1.79.9A2 2 0 0 0 5 15.24Z"></path></svg>
                                            </span>
                                        )}
                                        {conv.isFavorite && (
                                            <span className="text-accent" title="Favorite">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-[10px] text-text-muted font-light shrink-0 ml-2">
                                        {formatTimeAgo(conv.lastUpdated)}
                                    </span>
                                </div>
                                <p className="text-xs font-light text-text-secondary truncate mt-1">
                                    {conv.lastMessage || 'Start a conversation...'}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                    {conv.unreadCount > 0 && (
                                        <span className="text-[10px] text-primary font-medium">
                                            {conv.unreadCount} new
                                        </span>
                                    )}
                                    <span className="text-[10px] text-text-muted italic">
                                        {(() => {
                                            const lastActivity = new Date(conv.lastUpdated);
                                            const hoursSince   = (new Date() - lastActivity) / (1000 * 60 * 60);
                                            if (hoursSince < 2)  return 'Recently active';
                                            if (hoursSince < 24) return 'Active today';
                                            const h = lastActivity.getHours();
                                            return (h >= 20 || h <= 6) ? 'Usually online at night' : 'Usually online during day';
                                        })()}
                                    </span>
                                </div>
                            </div>

                            {/* Menu Button */}
                            <div className="relative">
                                <button
                                    onClick={(e) => toggleMenu(e, conv._id)}
                                    className="p-2 hover:bg-surface rounded-full transition-colors text-text-muted hover:text-text"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
                                </button>

                                <AnimatePresence>
                                    {openMenuId === conv._id && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                            className="absolute right-0 mt-2 w-48 bg-soft-surface border border-divider rounded-xl shadow-xl z-50 overflow-hidden"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <button
                                                onClick={(e) => { e.stopPropagation(); onPinConversation(conv._id); setOpenMenuId(null); }}
                                                className="w-full text-left px-4 py-3 text-sm hover:bg-surface transition-colors flex items-center space-x-3"
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="17" x2="12" y2="22"></line><path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.79-.9A2 2 0 0 1 15 10.76V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3v4.76a2 2 0 0 1-1.11 1.79l-1.79.9A2 2 0 0 0 5 15.24Z"></path></svg>
                                                <span>{conv.isPinned ? 'Unpin Chat' : 'Pin Chat'}</span>
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); onFavoriteConversation(conv._id); setOpenMenuId(null); }}
                                                className="w-full text-left px-4 py-3 text-sm hover:bg-surface transition-colors flex items-center space-x-3"
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>
                                                <span>{conv.isFavorite ? 'Remove Favorite' : 'Add to Favorites'}</span>
                                            </button>
                                            <div className="border-t border-divider"></div>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); onDeleteConversation(conv._id, conv.type); setOpenMenuId(null); }}
                                                className="w-full text-left px-4 py-3 text-sm hover:bg-error/10 text-error transition-colors flex items-center space-x-3"
                                            >
                                                {conv.type === 'group' || conv.type === 'community' ? (
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                                                ) : (
                                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
                                                )}
                                                <span>{conv.type === 'group' ? 'Leave Group' : conv.type === 'community' ? 'Leave Community' : 'Delete Chat'}</span>
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    );
                })}
            </AnimatePresence>

            {/* ── Suggested profiles (empty state) ── */}
            {!hasConversations && hasSuggestions && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="p-4 border-b border-divider bg-soft-surface/50"
                    >
                        <p className="text-xs font-bold uppercase tracking-widest text-text-muted">
                            Suggested for You
                        </p>
                    </motion.div>

                    {suggestedProfiles.map((profile, i) => (
                        <motion.div
                            key={profile._id}
                            custom={i}
                            variants={rowVariants}
                            initial="hidden"
                            animate="show"
                            whileHover={{ x: 4 }}
                            onClick={() => onStartChatFromSuggestion(profile._id)}
                            className="group cursor-pointer p-6 border-b border-divider flex items-center
                                       space-x-4 border-l-4 border-l-transparent hover:border-l-primary/40
                                       transition-colors duration-200"
                        >
                            <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center
                                            font-serif text-2xl text-primary shrink-0 overflow-hidden shadow-sm relative">
                                {profile.profilePicture ? (
                                    <img src={profile.profilePicture} alt="avatar" className="w-full h-full object-cover" />
                                ) : (
                                    profile.firstName?.[0] || '👤'
                                )}
                                <div className="absolute -bottom-1 -right-1 bg-primary text-background text-[8px]
                                                font-bold px-1.5 py-0.5 rounded-full">
                                    {profile.compatibility || 0}%
                                </div>
                            </div>

                            <div className="flex-1 overflow-hidden">
                                <p className="font-serif text-lg text-text truncate leading-tight">
                                    {profile.firstName} {profile.lastName}
                                </p>
                                <p className="text-xs font-light text-text-secondary truncate mt-1">
                                    {profile.relationshipGoals ? (
                                        <span className="capitalize">{profile.relationshipGoals}</span>
                                    ) : (
                                        'Networking'
                                    )} • {profile.year ? `Year ${profile.year}` : ''}
                                </p>
                            </div>

                            <motion.span
                                initial={{ opacity: 0, x: -4 }}
                                whileHover={{ opacity: 1, x: 0 }}
                                className="text-primary text-xl shrink-0"
                            >
                                &rarr;
                            </motion.span>
                        </motion.div>
                    ))}
                </>
            )}
        </div>
    );
};

export default ConversationList;
