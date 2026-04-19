import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSoulSync } from '../../hooks/useSoulSync';
import { useChatSocket } from '../../hooks/useChatSocket';
import ConversationList from '../../components/soulsync/ConversationList';
import ChatWindow from '../../components/soulsync/ChatWindow';
import SoulSyncConfirmModal from '../../components/soulsync/SoulSyncConfirmModal';

const ChatPage = () => {
    const { conversationId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { apiCall } = useSoulSync();
    const [conversations, setConversations] = useState([]);
    const [confirmConfig, setConfirmConfig] = useState({ isOpen: false, title: '', message: '', onConfirm: () => {}, isDanger: false });

    // Track current page for Nexia context awareness
    useEffect(() => {
        try {
            const detail = conversationId ? `Conversation open` : null;
            sessionStorage.setItem('soulsync_last_page', JSON.stringify({ page: conversationId ? 'In a chat conversation' : 'Chat list', detail, ts: Date.now() }));
        } catch (_) {}
    }, [conversationId]);

    const queryParams = new URLSearchParams(location.search);
    const targetUserId = queryParams.get('userId');

    const [suggestedProfiles, setSuggestedProfiles] = useState([]);
    const [resolving, setResolving] = useState(false);

    const fetchConversations = useCallback(async () => {
        try {
            const data = await apiCall('/conversations');
            setConversations(data.conversations || []);
        } catch (err) {
            console.error('Failed to load conversations', err);
        }
    }, [apiCall]);

    const handleNewConversation = useCallback(() => {
        fetchConversations();
    }, [fetchConversations]);

    useChatSocket(conversationId, { onNewConversation: handleNewConversation });

    async function fetchSuggestedProfiles() {
        try {
            const data = await apiCall('/matches?limit=5');
            if (data.matches && data.matches.length > 0) {
                setSuggestedProfiles(data.matches.map(m => ({
                    ...m.profile,
                    compatibility: m.score
                })));
            }
        } catch (err) {
            console.error('Failed to load suggested profiles', err);
        }
    }

    useEffect(() => {
        fetchConversations();
        // eslint-disable-next-line
    }, []);

    useEffect(() => {
        if (!targetUserId || resolving) return;
        const resolveExistingConversation = async () => {
            setResolving(true);
            try {
                const data = await apiCall(`/conversations/with/${targetUserId}`);
                if (data.conversationId) {
                    navigate(`/soulsync/chat/${data.conversationId}`, { replace: true });
                }
            } catch (err) {
                console.error('Failed to resolve existing conversation', err);
            } finally {
                setResolving(false);
            }
        };
        resolveExistingConversation();
        // eslint-disable-next-line
    }, [targetUserId]);

    useEffect(() => {
        if (conversations.length === 0) fetchSuggestedProfiles();
        // eslint-disable-next-line
    }, [conversations.length]);

    const handleSelectConversation  = (id) => navigate(`/soulsync/chat/${id}`);
    const handleStartChatFromSuggestion = (profileId) => navigate(`/soulsync/chat?userId=${profileId}`);
    const handleConversationCreated = useCallback(() => fetchConversations(), [fetchConversations]);

    const showSidebar = !(conversationId || targetUserId);
    const showWindow  = !!(conversationId  || targetUserId);

    return (
        <div className="theme-soulsync bg-background text-text font-sans h-[calc(100vh-64px)] p-4 sm:p-8 md:p-12 mb-0 pb-8 flex flex-col">
            <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col mt-2 h-full overflow-hidden">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className="flex justify-between items-center mb-6 pb-4 border-b border-divider shrink-0"
                >
                    <Link
                        to="/soulsync"
                        className="text-sm font-bold tracking-widest uppercase opacity-60 hover:opacity-100 hover:text-primary transition-all duration-300"
                    >
                        &larr; Back to Hub
                    </Link>
                </motion.div>

                {/* Main panel */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
                    className="flex-1 overflow-hidden border border-divider rounded-[24px] bg-surface shadow-soft flex"
                >
                    {/* Sidebar */}
                    <AnimatePresence initial={false}>
                        <motion.div
                            key="sidebar"
                            initial={{ opacity: 0, x: -24 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                            className={`${showWindow ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 border-r border-divider flex-col bg-soft-surface`}
                        >
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.25 }}
                                className="p-8 border-b border-divider shrink-0"
                            >
                                <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2 block">
                                    Messaging
                                </span>
                                <h2 className="font-serif text-3xl text-primary">Active Chats.</h2>
                            </motion.div>
                            <div className="flex-1 overflow-y-auto">
                                <ConversationList
                                    conversations={conversations}
                                    activeConversationId={conversationId}
                                    onSelectConversation={handleSelectConversation}
                                    suggestedProfiles={suggestedProfiles}
                                    onStartChatFromSuggestion={handleStartChatFromSuggestion}
                                    onPinConversation={async (id) => {
                                        try {
                                            await apiCall(`/conversations/${id}/pin`, 'PATCH');
                                            fetchConversations();
                                        } catch (err) {
                                            console.error('Failed to pin conversation', err);
                                        }
                                    }}
                                    onFavoriteConversation={async (id) => {
                                        try {
                                            await apiCall(`/conversations/${id}/favorite`, 'PATCH');
                                            fetchConversations();
                                        } catch (err) {
                                            console.error('Failed to favorite conversation', err);
                                        }
                                    }}
                                     onDeleteConversation={async (id, type) => {
                                        let title   = 'Delete Chat?';
                                        let message = 'Are you sure you want to delete this chat? This action cannot be undone.';
                                        let confirmLabel = 'Delete Chat';

                                        if (type === 'group') {
                                            title = 'Leave Group?';
                                            message = 'Are you sure you want to leave this group chat? You won\'t be able to re-join unless someone invites you back.';
                                            confirmLabel = 'Leave Group';
                                        }
                                        if (type === 'community') {
                                            title = 'Leave Community?';
                                            message = 'Are you sure you want to leave this community? You will lose access to its discussions and events.';
                                            confirmLabel = 'Leave Community';
                                        }

                                        setConfirmConfig({
                                            isOpen: true,
                                            title,
                                            message,
                                            confirmLabel,
                                            isDanger: true,
                                            onConfirm: async () => {
                                                try {
                                                    if (type === 'group') {
                                                        await apiCall(`/groups/${id}/leave`, 'POST');
                                                    } else if (type === 'community') {
                                                        await apiCall(`/communities/${id}/leave`, 'POST');
                                                    } else {
                                                        await apiCall(`/conversations/${id}`, 'DELETE');
                                                    }
                                                    if (conversationId === id) navigate('/soulsync/chat');
                                                    fetchConversations();
                                                } catch (err) {
                                                    console.error('Failed to remove conversation', err);
                                                } finally {
                                                    setConfirmConfig(prev => ({ ...prev, isOpen: false }));
                                                }
                                            }
                                        });
                                    }}
                                />
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Chat Window */}
                    <AnimatePresence mode="wait">
                        <div className={`${!showWindow ? 'hidden md:flex' : 'flex'} flex-1 flex-col bg-surface`}>
                            {resolving ? (
                                <motion.div
                                    key="resolving"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: [0.4, 1, 0.4] }}
                                    transition={{ duration: 1.6, repeat: Infinity }}
                                    className="flex-1 flex items-center justify-center font-serif text-xl italic text-text-muted"
                                >
                                    Opening chat...
                                </motion.div>
                            ) : (
                                <motion.div
                                    key={conversationId || targetUserId || 'empty'}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -10 }}
                                    transition={{ duration: 0.35, ease: 'easeOut' }}
                                    className="flex-1 flex flex-col overflow-hidden"
                                >
                                    <ChatWindow
                                        conversationId={conversationId}
                                        targetUserId={targetUserId}
                                        onConversationCreated={handleConversationCreated}
                                    />
                                </motion.div>
                            )}
                        </div>
                    </AnimatePresence>
                </motion.div>
            </div>
            
            <SoulSyncConfirmModal 
                {...confirmConfig}
                onCancel={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
};

export default ChatPage;
