import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { useSoulSync } from '../../hooks/useSoulSync';
import { fetchConnections, updateFilters, triggerRefresh } from '../../redux/slices/soulSyncSlice';
import SoulSyncSearchBar from '../../components/soulsync/SoulSyncSearchBar';

// ─── Animation variants ───────────────────────────────────────────────────────

const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    show:   { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

const tabLine = {
    hidden: { scaleX: 0 },
    show:   { scaleX: 1, transition: { duration: 0.3, ease: 'easeOut' } },
};

const gridVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09 } },
};

const cardVariants = {
    hidden: { opacity: 0, y: 28 },
    show:   { opacity: 1, y: 0, transition: { duration: 0.48, ease: 'easeOut' } },
    exit:   { opacity: 0, scale: 0.96, transition: { duration: 0.25 } },
};

const emptyVariants = {
    hidden: { opacity: 0, scale: 0.97 },
    show:   { opacity: 1, scale: 1, transition: { duration: 0.4 } },
};

// ─── Component ────────────────────────────────────────────────────────────────

const ConnectionListPage = () => {
    const dispatch   = useDispatch();
    const { apiCall } = useSoulSync();
    const navigate   = useNavigate();

    const { connections, loadingConnections: loading, needsRefresh, filters } =
        useSelector(state => state.soulSync);
    const [activeTab, setActiveTab] = useState('accepted');

    useEffect(() => {
        if (
            needsRefresh ||
            (connections.accepted.length === 0 &&
             connections.pending.length  === 0 &&
             connections.saved.length    === 0)
        ) {
            dispatch(fetchConnections());
        }
        // eslint-disable-next-line
    }, [needsRefresh]);

    const handleChat          = (id) => navigate(`/soulsync/chat?userId=${id}`);
    const handleProfileClick  = (id) => navigate(`/soulsync/profile/view/${id}`);

    const handleAccept = async (id) => {
        try {
            const res = await apiCall('/swipe', 'POST', { targetUserId: id, action: 'like' });
            if (res.success) dispatch(triggerRefresh());
        } catch (err) {
            console.error('Accept error:', err);
        }
    };

    const handleSearch = (query) => dispatch(updateFilters({ searchQuery: query }));

    const tabs = [
        { key: 'accepted', label: 'Mutual',    count: connections.accepted.length },
        { key: 'pending',  label: 'Pending',   count: connections.pending.length  },
        { key: 'saved',    label: 'Bookmarks', count: connections.saved.length    },
    ];

    const activeList = connections[activeTab] ?? [];

    // ── Render list ──────────────────────────────────────────────────────────
    const renderList = (list) => {
        if (loading && list.length === 0) {
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[...Array(3)].map((_, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0.3, 0.7, 0.3] }}
                            transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.15 }}
                            className="bg-surface border border-divider h-72 rounded-xl"
                        />
                    ))}
                </div>
            );
        }

        if (list.length === 0) {
            return (
                <motion.div
                    variants={emptyVariants}
                    initial="hidden"
                    animate="show"
                    className="py-24 flex flex-col items-center text-center border border-dashed border-divider rounded-xl bg-surface/40"
                >
                    <span className="text-5xl mb-5 opacity-40 select-none">
                        {activeTab === 'accepted' ? '🤝' : activeTab === 'pending' ? '⏳' : '🔖'}
                    </span>
                    <p className="font-serif text-2xl text-primary mb-3">Nothing here yet</p>
                    <p className="text-sm text-text-muted font-light max-w-xs leading-relaxed">
                        {activeTab === 'accepted'
                            ? 'Your mutual connections will appear once someone accepts your match.'
                            : activeTab === 'pending'
                            ? 'No pending requests from other students at the moment.'
                            : 'Profiles you bookmark on the discovery feed will appear here.'}
                    </p>
                </motion.div>
            );
        }

        return (
            <motion.div
                key={activeTab}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                variants={gridVariants}
                initial="hidden"
                animate="show"
            >
                {list.map(user => {
                    const photoSrc = user.profilePicture || null;

                    return (
                        <motion.div
                            key={user._id}
                            variants={cardVariants}
                            whileHover={{ y: -6, boxShadow: '0 16px 40px rgba(0,0,0,0.10)' }}
                            onClick={() => handleProfileClick(user._id)}
                            className="group bg-surface border border-divider hover:border-transparent
                                       transition-colors duration-300 overflow-hidden flex flex-col cursor-pointer rounded-xl"
                        >
                            {/* Photo */}
                            <div className="h-52 bg-soft-surface relative overflow-hidden border-b border-divider">
                                {photoSrc ? (
                                    <motion.img
                                        src={photoSrc}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                        whileHover={{ scale: 1.06 }}
                                        transition={{ duration: 0.6 }}
                                        onError={(e) => { e.target.style.display = 'none'; }}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-5xl select-none">
                                        {user.incognitoAvatar || '✨'}
                                    </div>
                                )}

                                {/* Trust badge */}
                                <motion.div
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="absolute bottom-3 left-3 bg-background/90 backdrop-blur-sm
                                               px-2.5 py-1.5 flex items-center gap-2 border border-divider rounded-md"
                                >
                                    <motion.span
                                        className="w-2 h-2 rounded-full bg-primary"
                                        animate={{ opacity: [1, 0.3, 1] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                    />
                                    <span className="text-[10px] font-bold tracking-widest uppercase text-text-secondary">
                                        T-Score: {user.trustScore || 50}
                                    </span>
                                </motion.div>

                                {/* Pending badge */}
                                {activeTab === 'pending' && (
                                    <div className="absolute top-3 right-3 bg-primary/90 text-background
                                                    text-[9px] font-bold tracking-widest uppercase px-2 py-1 rounded">
                                        Pending
                                    </div>
                                )}
                            </div>

                            {/* Info */}
                            <div className="p-6 flex flex-col flex-1">
                                <h3 className="font-serif text-2xl text-primary mb-1">
                                    {user.firstName} {user.lastName}
                                </h3>
                                <span className="text-xs uppercase tracking-widest text-text-muted mb-5">
                                    {user.year ? `Year ${user.year}` : 'Student'}{user.relationshipGoals ? ` • ${user.relationshipGoals}` : ''}
                                </span>

                                <div className="mt-auto pt-4 flex gap-3">
                                    {activeTab === 'accepted' && (
                                        <motion.button
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.96 }}
                                            onClick={(e) => { e.stopPropagation(); handleChat(user._id); }}
                                            className="flex-1 py-2.5 bg-primary text-background text-[10px]
                                                       font-bold tracking-widest uppercase hover:bg-text transition-colors rounded-lg"
                                        >
                                            Message
                                        </motion.button>
                                    )}
                                    {activeTab === 'pending' && (
                                        <motion.button
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.96 }}
                                            onClick={(e) => { e.stopPropagation(); handleAccept(user._id); }}
                                            className="flex-1 py-2.5 bg-primary text-background text-[10px]
                                                       font-bold tracking-widest uppercase hover:shadow-strong transition-all rounded-lg"
                                        >
                                            Accept Match
                                        </motion.button>
                                    )}
                                    <motion.button
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.96 }}
                                        onClick={(e) => { e.stopPropagation(); handleProfileClick(user._id); }}
                                        className="flex-1 py-2.5 border border-divider text-text-secondary text-[10px]
                                                   font-bold tracking-widest uppercase hover:border-text transition-colors rounded-lg"
                                    >
                                        View
                                    </motion.button>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </motion.div>
        );
    };

    // ── Page ─────────────────────────────────────────────────────────────────
    return (
        <div className="theme-soulsync min-h-[calc(100vh-73px)] bg-background text-text font-sans p-4 sm:p-8 md:p-12 pb-20">
            <div className="max-w-6xl mx-auto mt-4">

                {/* Header */}
                <motion.header
                    variants={headerVariants}
                    initial="hidden"
                    animate="show"
                    className="mb-12 pb-4 border-b border-divider flex flex-col md:flex-row justify-between items-start md:items-end gap-6"
                >
                    <div>
                        <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-2 block"
                        >
                            Network
                        </motion.span>
                        <motion.h1
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.18, duration: 0.5 }}
                            className="font-serif text-4xl font-normal text-primary"
                        >
                            Your Connections
                        </motion.h1>
                    </div>
                    <motion.div
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.22 }}
                    >
                        <Link
                            to="/soulsync"
                            className="text-xs font-bold tracking-widest uppercase text-primary border-b border-primary pb-1 hover:text-text hover:border-text transition-colors"
                        >
                            Ecosystem Hub
                        </Link>
                    </motion.div>
                </motion.header>

                {/* Search */}
                <motion.div
                    className="mb-8"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.28 }}
                >
                    <SoulSyncSearchBar onSearch={handleSearch} placeholder="Search your connections..." />
                </motion.div>

                {/* Tabs */}
                <motion.div
                    className="flex gap-8 mb-12 border-b border-divider/50 pb-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.34 }}
                >
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`relative text-xs font-bold tracking-widest uppercase pb-1 transition-colors duration-300
                                ${activeTab === tab.key ? 'text-primary' : 'text-text-muted hover:text-text'}`}
                        >
                            {tab.label} ({tab.count})
                            {activeTab === tab.key && (
                                <motion.span
                                    layoutId="tab-underline"
                                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary origin-left"
                                    variants={tabLine}
                                    initial="hidden"
                                    animate="show"
                                />
                            )}
                        </button>
                    ))}
                </motion.div>

                {/* Content — AnimatePresence for tab switching */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.28 }}
                    >
                        {renderList(activeList)}
                    </motion.div>
                </AnimatePresence>

            </div>
        </div>
    );
};

export default ConnectionListPage;
