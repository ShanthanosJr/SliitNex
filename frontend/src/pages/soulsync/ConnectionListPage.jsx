import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { useSoulSync } from '../../hooks/useSoulSync';
import { fetchConnections, updateFilters, triggerRefresh } from '../../redux/slices/soulSyncSlice';
import SoulSyncSearchBar from '../../components/soulsync/SoulSyncSearchBar';
import SoulSyncConfirmModal from '../../components/soulsync/SoulSyncConfirmModal';
import StoryStrip from '../../components/soulsync/StoryStrip';
import StoryViewer from '../../components/soulsync/StoryViewer';
import PostFeed from '../../components/soulsync/PostFeed';
import StoryCreateModal from '../../components/soulsync/StoryCreateModal';
import { fetchStories, fetchPosts, createStory, createPost, toggleLike, addComment, deletePost, deleteStory } from '../../redux/slices/soulSyncFeedSlice';

// ── Components ──────────────────────────────────────────────────────────

const CreateGroupModal = ({ isOpen, onClose, mutuals, onCreate }) => {
    const [groupName, setGroupName] = useState('');
    const [selectedMembers, setSelectedMembers] = useState([]);
    const [description, setDescription] = useState('');

    const toggleMember = (id) => {
        setSelectedMembers(prev =>
            prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
        );
    };

    const handleCreate = () => {
        if (!groupName.trim() || selectedMembers.length === 0) return;
        onCreate({ name: groupName, participants: selectedMembers, description });
        setGroupName('');
        setSelectedMembers([]);
        setDescription('');
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-background/80 backdrop-blur-md"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg bg-surface border border-divider rounded-3xl shadow-strong overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        <div className="p-8 border-b border-divider">
                            <h2 className="font-serif text-3xl text-primary mb-2">Create Student Group.</h2>
                            <p className="text-xs text-text-muted uppercase tracking-[0.2em]">Build your collective</p>
                        </div>

                        <div className="p-8 space-y-6 overflow-y-auto">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Group Name</label>
                                <input
                                    type="text"
                                    value={groupName}
                                    onChange={(e) => setGroupName(e.target.value)}
                                    placeholder="e.g. SLIIT Dev Squad"
                                    className="w-full bg-soft-surface border-b border-divider p-3 text-sm focus:outline-none focus:border-primary transition-colors text-text"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Description (Optional)</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="What is this group about?"
                                    className="w-full bg-soft-surface border-b border-divider p-3 text-sm focus:outline-none focus:border-primary transition-colors text-text resize-none"
                                    rows="2"
                                />
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Select Mutuals ({selectedMembers.length})</label>
                                <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2">
                                    {mutuals && mutuals.length > 0 ? mutuals.map(user => (
                                        <div
                                            key={user._id}
                                            onClick={() => toggleMember(user._id)}
                                            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center gap-3
                                                ${selectedMembers.includes(user._id)
                                                    ? 'bg-primary/5 border-primary shadow-sm'
                                                    : 'bg-soft-surface border-transparent hover:border-divider'}`}
                                        >
                                            <div className="w-8 h-8 rounded-full bg-surface border border-divider flex items-center justify-center overflow-hidden">
                                                {user.profilePicture ? (
                                                    <img src={user.profilePicture} alt="Avatar" className="w-full h-full object-cover" />
                                                ) : <span className="text-xs font-serif text-primary">{user.firstName[0]}</span>}
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-xs font-bold text-text">{user.firstName} {user.lastName}</p>
                                                <p className="text-[10px] text-text-muted tracking-tight">Year {user.year} • {user.semester}nd Sem</p>
                                            </div>
                                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors
                                                ${selectedMembers.includes(user._id) ? 'bg-primary border-primary' : 'border-divider'}`}>
                                                {selectedMembers.includes(user._id) && <span className="text-[8px] text-background">✓</span>}
                                            </div>
                                        </div>
                                    )) : (
                                        <p className="text-xs text-text-muted italic text-center py-4">No mutual connections available to add.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="p-8 bg-soft-surface flex gap-4">
                            <button
                                onClick={onClose}
                                className="flex-1 py-3 border border-divider text-[10px] font-bold uppercase tracking-widest text-text-muted hover:text-text transition-colors rounded-xl cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreate}
                                disabled={!groupName.trim() || selectedMembers.length === 0}
                                className="flex-1 py-3 bg-primary text-background text-[10px] font-bold uppercase tracking-widest hover:shadow-strong transition-all rounded-xl disabled:opacity-50 cursor-pointer"
                            >
                                Confirm Creation
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

const CreateCommunityModal = ({ isOpen, onClose, onCreate }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('General');
    const [icon, setIcon] = useState('🌍');

    const categories = ['Technology', 'Gaming', 'Academic', 'General', 'Social', 'Music', 'Sports'];
    const emojis = ['🌍', '💻', '🎮', '📚', '🎨', '🎵', '🏀', '🎭', '🌱', '🚀'];

    const handleCreate = () => {
        if (!name.trim() || !description.trim()) return;
        onCreate({ name, description, category, icon });
        setName('');
        setDescription('');
        setCategory('General');
        setIcon('🌍');
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-background/80 backdrop-blur-md"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="relative w-full max-w-lg bg-surface border border-divider rounded-3xl shadow-strong overflow-hidden flex flex-col max-h-[90vh]"
                    >
                        <div className="p-8 border-b border-divider">
                            <h2 className="font-serif text-3xl text-primary mb-2">Start a Community.</h2>
                            <p className="text-xs text-text-muted uppercase tracking-[0.2em]">Create a space for everyone</p>
                        </div>

                        <div className="p-8 space-y-6 overflow-y-auto">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Community Name</label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. SLIIT Chess Enthusiasts"
                                    className="w-full bg-soft-surface border-b border-divider p-3 text-sm focus:outline-none focus:border-primary transition-colors text-text"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="What is this community about? Be descriptive."
                                    className="w-full bg-soft-surface border-b border-divider p-3 text-sm focus:outline-none focus:border-primary transition-colors text-text resize-none"
                                    rows="3"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Category</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full bg-soft-surface border-b border-divider p-3 text-sm focus:outline-none focus:border-primary transition-colors text-text"
                                    >
                                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Pick an Icon</label>
                                    <div className="flex flex-wrap gap-2 p-2 bg-soft-surface rounded-xl border border-divider">
                                        {emojis.map(e => (
                                            <button
                                                key={e}
                                                onClick={() => setIcon(e)}
                                                className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all cursor-pointer ${icon === e ? 'bg-primary text-background' : 'hover:bg-background/50'}`}
                                            >
                                                {e}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-8 bg-soft-surface flex gap-4">
                            <button
                                onClick={onClose}
                                className="flex-1 py-3 border border-divider text-[10px] font-bold uppercase tracking-widest text-text-muted hover:text-text transition-colors rounded-xl cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreate}
                                disabled={!name.trim() || !description.trim()}
                                className="flex-1 py-3 bg-primary text-background text-[10px] font-bold uppercase tracking-widest hover:shadow-strong transition-all rounded-xl disabled:opacity-50 cursor-pointer"
                            >
                                Launch Community
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

// ─── Animation variants ───────────────────────────────────────────────────────

const headerVariants = {
    hidden: { opacity: 0, y: -20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

const tabLine = {
    hidden: { scaleX: 0 },
    show: { scaleX: 1, transition: { duration: 0.3, ease: 'easeOut' } },
};

const gridVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09 } },
};

const cardVariants = {
    hidden: { opacity: 0, y: 28 },
    show: { opacity: 1, y: 0, transition: { duration: 0.48, ease: 'easeOut' } },
    exit: { opacity: 0, scale: 0.96, transition: { duration: 0.25 } },
};

const emptyVariants = {
    hidden: { opacity: 0, scale: 0.97 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.4 } },
};

// ─── Component ────────────────────────────────────────────────────────────────

const ConnectionListPage = () => {
    const dispatch = useDispatch();
    const { apiCall } = useSoulSync();
    const navigate = useNavigate();

    const { connections, loadingConnections: loading, needsRefresh, filters } =
        useSelector(state => state.soulSync);
    const { stories, posts, loadingStories, loadingPosts, pagination } = 
        useSelector(state => state.soulSyncFeed);
    const { user: currentUser } = useSelector(state => state.auth);

    const [activeTab, setActiveTab] = useState('accepted');
    const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
    const [showCreateCommunityModal, setShowCreateCommunityModal] = useState(false);
    const [confirmConfig, setConfirmConfig] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {}, isDanger: false });
    const [viewingStoryAuthorId, setViewingStoryAuthorId] = useState(null);
    const [showStoryCreateModal, setShowStoryCreateModal] = useState(false);

    useEffect(() => {
        // Track current page for Nexia context awareness
        try {
            sessionStorage.setItem('soulsync_last_page', JSON.stringify({ page: 'Connection Journal', detail: null, ts: Date.now() }));
        } catch (_) {}

        if (needsRefresh) {
            dispatch(fetchConnections());
        }
        dispatch(fetchStories());
        dispatch(fetchPosts({ page: 1 }));
    }, [dispatch, needsRefresh]);

    const handleChat = useCallback((id) => navigate(`/soulsync/chat?userId=${id}`), [navigate]);
    const handleProfileClick = useCallback((id) => navigate(`/soulsync/profile/view/${id}`), [navigate]);

    const handleAccept = useCallback(async (targetId) => {
        try {
            const data = await apiCall('/connect', 'POST', { targetUserId: targetId });
            if (data.success) {
                dispatch(triggerRefresh());
            }
        } catch (err) {
            console.error('Accept connection error:', err);
        }
    }, [apiCall, dispatch]);

    const handleCreateGroup = useCallback(async (groupData) => {
        try {
            const payload = {
                name: groupData.name,
                description: groupData.description,
                participantIds: groupData.participants
            };

            const data = await apiCall('/groups', 'POST', payload);
            if (data.success) {
                setShowCreateGroupModal(false);
                dispatch(triggerRefresh());
                navigate(`/soulsync/chat/${data.conversation._id}`);
            }
        } catch (err) {
            console.error('Create group error:', err);
        }
    }, [apiCall, dispatch, navigate]);

    const handleCreateCommunity = useCallback(async (communityData) => {
        try {
            const data = await apiCall('/communities', 'POST', communityData);
            if (data.success) {
                setShowCreateCommunityModal(false);
                dispatch(triggerRefresh());
                navigate(`/soulsync/chat/${data.conversation._id}`);
            }
        } catch (err) {
            console.error('Create community error:', err);
        }
    }, [apiCall, dispatch, navigate]);

    const handleSearch = useCallback((query) => {
        dispatch(updateFilters({ searchQuery: query }));
    }, [dispatch]);

    const handleUnconnect = useCallback(async (id) => {
        setConfirmConfig({
            isOpen: true,
            title: 'End Connection?',
            message: 'Are you sure you want to unconnect from this student? You will no longer be able to message them directly.',
            confirmLabel: 'Yes, Unconnect',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const res = await apiCall(`/connections/${id}`, 'DELETE');
                    if (res.success) dispatch(triggerRefresh());
                } catch (err) {
                    console.error('Unconnect error:', err);
                } finally {
                    setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                }
            }
        });
    }, [apiCall, dispatch]);

    const handleCancelRequest = useCallback(async (id) => {
        setConfirmConfig({
            isOpen: true,
            title: 'Cancel Request?',
            message: 'Are you sure you want to cancel your connection request? You can always swipe on them again later.',
            confirmLabel: 'Yes, Cancel Request',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const res = await apiCall(`/connections/${id}`, 'DELETE');
                    if (res.success) dispatch(triggerRefresh());
                } catch (err) {
                    console.error('Cancel request error:', err);
                } finally {
                    setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                }
            }
        });
    }, [apiCall, dispatch]);

    const handleRemoveBookmark = useCallback(async (id) => {
        try {
            const res = await apiCall('/save', 'POST', { targetUserId: id });
            if (res.success) dispatch(triggerRefresh());
        } catch (err) {
            console.error('Remove bookmark error:', err);
        }
    }, [apiCall, dispatch]);

    const handleLeaveCommunity = useCallback(async (communityId) => {
        setConfirmConfig({
            isOpen: true,
            title: 'Leave Community?',
            message: 'Are you sure you want to leave this community? You will lose access to its discussions and events.',
            confirmLabel: 'Leave Community',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const res = await apiCall(`/communities/${communityId}/leave`, 'POST');
                    if (res.success) dispatch(triggerRefresh());
                } catch (err) {
                    console.error('Leave community error:', err);
                } finally {
                    setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                }
            }
        });
    }, [apiCall, dispatch]);

    const handleJoinCommunity = useCallback(async (communityId) => {
        try {
            const res = await apiCall(`/communities/${communityId}/join`, 'POST');
            if (res.success) dispatch(triggerRefresh());
        } catch (err) {
            console.error('Join community error:', err);
        }
    }, [apiCall, dispatch]);

    const handleLeaveGroup = useCallback(async (groupId) => {
        setConfirmConfig({
            isOpen: true,
            title: 'Leave Group?',
            message: 'Are you sure you want to leave this group chat? You won\'t be able to re-join unless someone invites you back.',
            confirmLabel: 'Leave Group',
            isDanger: true,
            onConfirm: async () => {
                try {
                    const res = await apiCall(`/groups/${groupId}/leave`, 'POST');
                    if (res.success) dispatch(triggerRefresh());
                } catch (err) {
                    console.error('Leave group error:', err);
                } finally {
                    setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                }
            }
        });
    }, [apiCall, dispatch]);

    const handleAddStory = () => {
        setShowStoryCreateModal(true);
    };

    const handleCreateStorySubmit = (data) => {
        dispatch(createStory(data));
    };

    const handlePostLike = (id) => dispatch(toggleLike(id));
    const handlePostComment = (id, text) => dispatch(addComment({ postId: id, text }));
    const handlePostDelete = (id) => dispatch(deletePost(id));
    const handleLoadMorePosts = () => dispatch(fetchPosts({ page: pagination.page + 1 }));
    const handleStoryDelete = (id) => dispatch(deleteStory(id));

    const handleStoryReply = useCallback(async (authorId, story, text) => {
        try {
            const payload = {
                receiverId: authorId,
                content: text,
                type: 'text',
                storyReply: {
                    storyId: story._id,
                    mediaUrl: story.media.url,
                    mediaType: story.media.type,
                    caption: story.caption
                }
            };
            const data = await apiCall('/conversations/message', 'POST', payload);
            if (data.success) {
                // We don't necessarily want to navigate away, just show success
                console.log('Story reply sent');
                setViewingStoryAuthorId(null); // Close viewer after reply
            }
        } catch (err) {
            console.error('Story reply error:', err);
        }
    }, [apiCall]);

    const tabs = [
        { key: 'feed', label: 'Feed', count: pagination.total || 0 },
        { key: 'accepted', label: 'Mutual', count: connections?.accepted?.length || 0 },
        { key: 'pending', label: 'Pending', count: connections?.pending?.length || 0 },
        { key: 'saved', label: 'Bookmarks', count: connections?.saved?.length || 0 },
        { key: 'groups', label: 'Groups', count: connections?.groups?.length || 0 },
        { key: 'communities', label: 'Communities', count: connections?.communities?.length || 0 },
    ];

    const activeList = connections?.[activeTab] ?? [];

    // ── Render list ──────────────────────────────────────────────────────────
    const renderList = () => {
        const isGroup = activeTab === 'groups';
        const isCommunity = activeTab === 'communities';
        const isFeed = activeTab === 'feed';
        const list = connections?.[activeTab] ?? [];
        const discoverable = isCommunity ? (connections?.discoverableCommunities || []) : [];

        if (isFeed) {
            return (
                <div className="max-w-3xl mx-auto bg-soft-surface/30 rounded-[3rem] p-6 md:p-12 shadow-sm border border-divider/20">
                    <div className="space-y-12">
                        {/* Stories moved here for Journal-style feed */}
                    <motion.div
                        className="mb-8"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <StoryStrip 
                            stories={stories} 
                            currentUser={currentUser} 
                            onAddStory={handleAddStory}
                            onViewStory={(id) => setViewingStoryAuthorId(id)}
                        />
                    </motion.div>

                    <PostFeed
                        posts={posts}
                        currentUser={currentUser}
                        onLike={handlePostLike}
                        onComment={handlePostComment}
                        onDelete={handlePostDelete}
                        onCreatePost={(data) => dispatch(createPost(data))}
                        loading={loadingPosts}
                        pagination={pagination}
                        onLoadMore={handleLoadMorePosts}
                    />
                </div>
            </div>
            );
        }

        if (loading && list.length === 0 && discoverable.length === 0) {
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

        if (list.length === 0 && discoverable.length === 0) {
            return (
                <motion.div
                    variants={emptyVariants}
                    initial="hidden"
                    animate="show"
                    className="py-24 flex flex-col items-center text-center border border-dashed border-divider rounded-xl bg-surface/40"
                >
                    <span className="text-5xl mb-5 opacity-40 select-none">
                        {activeTab === 'accepted' ? '🤝' :
                            activeTab === 'pending' ? '⏳' :
                                activeTab === 'saved' ? '🔖' :
                                    activeTab === 'groups' ? '👥' : '🌍'}
                    </span>
                    <p className="font-serif text-2xl text-primary mb-3">
                        {activeTab === 'groups' ? 'No groups found' :
                            activeTab === 'communities' ? 'No communities found' : 'Nothing here yet'}
                    </p>
                    <p className="text-sm text-text-muted font-light max-w-xs leading-relaxed mb-6">
                        {activeTab === 'accepted'
                            ? 'Your mutual connections will appear once someone accepts your match.'
                            : activeTab === 'pending'
                                ? 'No Pendings! You are all caught up with your requests.'
                                : activeTab === 'saved'
                                    ? 'Profiles you bookmark on the discovery feed will appear here.'
                                    : activeTab === 'groups'
                                        ? 'You haven\'t joined any student groups yet. Start one with your mutuals!'
                                        : 'Discover and join student communities to meet like-minded people.'}
                    </p>
                    {(activeTab === 'groups' || activeTab === 'communities') && (
                        <button
                            onClick={() => activeTab === 'groups' ? setShowCreateGroupModal(true) : navigate('/soulsync')}
                            className="px-6 py-2 bg-primary text-background text-[10px] font-bold tracking-widest uppercase rounded-lg hover:shadow-strong transition-all cursor-pointer"
                        >
                            {activeTab === 'groups' ? 'Create First Group' : 'Explore Communities'}
                        </button>
                    )}
                </motion.div>
            );
        }

        const renderCard = (item, isDiscoverable = false) => {
            if (!item) return null;
            const photoSrc = (item.profilePicture || item.groupIcon || item.icon) || null;
            const displayName = isGroup || isCommunity ? item.name : `${item.firstName} ${item.lastName}`;

            return (
                <motion.div
                    key={item._id}
                    variants={cardVariants}
                    whileHover={{ y: -6, boxShadow: '0 16px 40px rgba(0,0,0,0.10)' }}
                    onClick={() => {
                        if (isDiscoverable) return;
                        if (isCommunity || isGroup) {
                            navigate(`/soulsync/chat/${item.conversationId || item._id}`);
                        } else {
                            handleProfileClick(item._id);
                        }
                    }}
                    className={`group bg-surface border border-divider hover:border-transparent
                               transition-colors duration-300 overflow-hidden flex flex-col rounded-xl 
                               ${isDiscoverable ? 'cursor-default' : 'cursor-pointer'}`}
                >
                    {/* Photo / Icon */}
                    <div className="h-52 bg-soft-surface relative overflow-hidden border-b border-divider">
                        {isCommunity || isGroup ? (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-soft-surface to-background p-6">
                                <span className="text-6xl mb-4">{item.icon || item.groupIcon || '👥'}</span>
                                {isCommunity && <span className="text-[10px] font-bold tracking-widest text-primary uppercase">{item.category}</span>}
                            </div>
                        ) : photoSrc ? (
                            <motion.img
                                src={photoSrc}
                                alt="Profile"
                                className="w-full h-full object-cover"
                                whileHover={{ scale: 1.06 }}
                                transition={{ duration: 0.6 }}
                                onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-5xl select-none">
                                {item.incognitoAvatar || '✨'}
                            </div>
                        )}

                        {/* Badges */}
                        {!isGroup && !isCommunity && (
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
                                    T-Score: {item.trustScore || 50}
                                </span>
                            </motion.div>
                        )}

                        {activeTab === 'pending' && (
                            <div className="absolute top-3 right-3 bg-primary/90 text-background
                                            text-[9px] font-bold tracking-widest uppercase px-2 py-1 rounded">
                                Pending
                            </div>
                        )}

                        {isGroup && (
                            <div className="absolute top-3 right-3 bg-primary/90 text-background
                                            text-[9px] font-bold tracking-widest uppercase px-2 py-1 rounded">
                                {item.participants?.length || 0} Members
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div className="p-6 flex flex-col flex-1">
                        <h3 className="font-serif text-2xl text-primary mb-1 line-clamp-1">
                            {displayName}
                        </h3>
                        <span className="text-xs uppercase tracking-widest text-text-muted mb-4 block min-h-[1rem]">
                            {isCommunity ? `${item.memberCount || 0} active students` :
                                isGroup ? (item.description || 'Student Group Chat') :
                                    `${item.year ? `Year ${item.year}` : 'Student'}${item.relationshipGoals ? ` • ${item.relationshipGoals}` : ''}`}
                        </span>

                        <div className="mt-auto pt-4 flex flex-wrap gap-3">
                            {activeTab === 'pending' ? (
                                item.isOutgoingRequest ? (
                                    <motion.button
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.96 }}
                                        onClick={(e) => { e.stopPropagation(); handleCancelRequest(item._id); }}
                                        className="flex-1 py-2.5 bg-background text-red-500 border border-red-200 text-center text-[10px] font-bold tracking-widest uppercase rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                                    >
                                        Cancel Request
                                    </motion.button>
                                ) : (
                                    <motion.button
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.96 }}
                                        onClick={(e) => { e.stopPropagation(); handleAccept(item._id); }}
                                        className="flex-1 py-2.5 bg-primary text-background text-[10px] font-bold tracking-widest uppercase hover:shadow-strong transition-all rounded-lg cursor-pointer"
                                    >
                                        Accept Match
                                    </motion.button>
                                )
                            ) : (
                                <>
                                    <div className="flex items-center space-x-3 w-full">
                                        {isDiscoverable ? (
                                            <motion.button
                                                whileHover={{ scale: 1.03 }}
                                                whileTap={{ scale: 0.96 }}
                                                onClick={(e) => { e.stopPropagation(); handleJoinCommunity(item._id); }}
                                                className="w-full py-2.5 bg-primary text-background text-[10px] font-bold tracking-widest uppercase rounded-lg hover:shadow-strong transition-all cursor-pointer"
                                            >
                                                Join Community
                                            </motion.button>
                                        ) : (
                                            <motion.button
                                                whileHover={{ scale: 1.03 }}
                                                whileTap={{ scale: 0.96 }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (isCommunity || isGroup) {
                                                        navigate(`/soulsync/chat/${item.conversationId || item._id}`);
                                                    } else {
                                                        handleChat(item._id);
                                                    }
                                                }}
                                                className="flex-1 min-w-[100px] py-2.5 bg-primary text-background text-[10px] font-bold tracking-widest uppercase hover:bg-text transition-colors rounded-lg cursor-pointer"
                                            >
                                                {(isCommunity || isGroup) ? 'Open Chat' : 'Message'}
                                            </motion.button>
                                        )}

                                        {!isDiscoverable && !isCommunity && !isGroup && (
                                            <motion.button
                                                whileHover={{ scale: 1.03 }}
                                                whileTap={{ scale: 0.96 }}
                                                onClick={(e) => { e.stopPropagation(); handleProfileClick(item._id); }}
                                                className="flex-1 py-2.5 border border-divider text-text-secondary text-[10px] font-bold tracking-widest uppercase hover:border-text transition-colors rounded-lg cursor-pointer"
                                            >
                                                View Profile
                                            </motion.button>
                                        )}
                                    </div>

                                    {!isDiscoverable && (isCommunity || isGroup || activeTab === 'accepted' || activeTab === 'saved') && (
                                        <motion.button
                                            whileHover={{ scale: 1.03 }}
                                            whileTap={{ scale: 0.96 }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (isCommunity) handleLeaveCommunity(item._id);
                                                else if (isGroup) handleLeaveGroup(item._id);
                                                else if (activeTab === 'saved') handleRemoveBookmark(item._id);
                                                else handleUnconnect(item._id);
                                            }}
                                            className="px-4 py-2.5 border border-red-200 text-red-500 text-[10px] w-full font-bold tracking-widest uppercase hover:bg-red-50 transition-colors rounded-lg mt-3 cursor-pointer"
                                        >
                                            {(isCommunity || isGroup) ? 'Leave' : 'Remove'}
                                        </motion.button>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </motion.div>
            );
        };

        return (
            <div className="space-y-16">
                {list.length > 0 && (
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        variants={gridVariants}
                        initial="hidden"
                        animate="show"
                    >
                        {list.map(item => renderCard(item))}
                    </motion.div>
                )}

                {isCommunity && discoverable.length > 0 && (
                    <div className="space-y-8">
                        <div className="flex items-center space-x-6">
                            <h3 className="font-serif text-2xl text-primary whitespace-nowrap">Discover Communities</h3>
                            <div className="h-px w-full bg-divider"></div>
                        </div>
                        <motion.div
                            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                            variants={gridVariants}
                            initial="hidden"
                            animate="show"
                        >
                            {discoverable.map(item => renderCard(item, true))}
                        </motion.div>
                    </div>
                )}
            </div>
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
                        className="flex items-center gap-6"
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.22 }}
                    >
                        {activeTab === 'groups' && (
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-4 py-2 bg-primary text-background text-[10px] font-bold tracking-widest uppercase rounded-md flex items-center gap-2 cursor-pointer"
                                onClick={() => setShowCreateGroupModal(true)}
                            >
                                <span className="text-sm">+</span> Create Group
                            </motion.button>
                        )}
                        {activeTab === 'communities' && (
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="px-4 py-2 bg-primary text-background text-[10px] font-bold tracking-widest uppercase rounded-md flex items-center gap-2 cursor-pointer"
                                onClick={() => setShowCreateCommunityModal(true)}
                            >
                                <span className="text-sm">+</span> Create Community
                            </motion.button>
                        )}
                        <Link
                            to="/soulsync"
                            className="text-xs font-bold tracking-widest uppercase text-primary border-b border-primary pb-1 hover:text-text hover:border-text transition-colors"
                        >
                            Ecosystem Hub
                        </Link>
                    </motion.div>
                </motion.header>

                {/* Stories row removed from here and moved into the Feed tab column */}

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
                            className={`relative text-xs font-bold tracking-widest uppercase pb-1 transition-colors duration-300 cursor-pointer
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
                        {renderList()}
                    </motion.div>
                </AnimatePresence>

                <CreateGroupModal
                    isOpen={showCreateGroupModal}
                    onClose={() => setShowCreateGroupModal(false)}
                    mutuals={connections?.accepted || []}
                    onCreate={handleCreateGroup}
                />

                <CreateCommunityModal
                    isOpen={showCreateCommunityModal}
                    onClose={() => setShowCreateCommunityModal(false)}
                    onCreate={handleCreateCommunity}
                />

                <SoulSyncConfirmModal
                    {...confirmConfig}
                    onCancel={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
                />

                {/* Story Viewer */}
                {viewingStoryAuthorId && (
                    <StoryViewer 
                        groups={stories} 
                        initialAuthorId={viewingStoryAuthorId} 
                        currentUser={currentUser}
                        onDelete={handleStoryDelete}
                        onClose={() => setViewingStoryAuthorId(null)} 
                        onReply={handleStoryReply}
                    />
                )}

                <StoryCreateModal 
                    isOpen={showStoryCreateModal}
                    onClose={() => setShowStoryCreateModal(false)}
                    onCreateStory={handleCreateStorySubmit}
                    currentUser={currentUser}
                />
            </div>
        </div>
    );
};

export default ConnectionListPage;
