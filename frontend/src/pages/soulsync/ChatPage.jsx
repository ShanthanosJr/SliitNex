import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';
import { useChatSocket } from '../../hooks/useChatSocket';
import ConversationList from '../../components/soulsync/ConversationList';
import ChatWindow from '../../components/soulsync/ChatWindow';

const ChatPage = () => {
    const { conversationId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { apiCall } = useSoulSync();
    const [conversations, setConversations] = useState([]);

    const queryParams = new URLSearchParams(location.search);
    const targetUserId = queryParams.get('userId');
    const communityId = queryParams.get('communityId');
    const groupId = queryParams.get('groupId');

    // Default suggested profiles for empty state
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

    // Called by socket hook when a new_conversation_refresh event fires
    const handleNewConversation = useCallback(() => {
        fetchConversations();
    }, [fetchConversations]);

    // Attach the socket at the page level so sidebar always reflects live updates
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
        if (resolving) return;

        const resolveExistingConversation = async () => {
            setResolving(true);
            try {
                let url = '';
                if (targetUserId) {
                    url = `/conversations/with/${targetUserId}`;
                } else if (communityId) {
                    url = `/conversations?communityId=${communityId}`;
                } else if (groupId) {
                    url = `/conversations?groupId=${groupId}`;
                }

                if (!url) {
                    setResolving(false);
                    return;
                }

                const data = await apiCall(url);
                
                if (targetUserId && data.conversationId) {
                    navigate(`/soulsync/chat/${data.conversationId}`, { replace: true });
                } else if ((communityId || groupId) && data.conversations) {
                    // For community/group, find the matching one in the list
                    const match = data.conversations.find(c => 
                        (communityId && c.communityId?._id === communityId) || 
                        (groupId && c.groupId?._id === groupId)
                    );
                    if (match) {
                        navigate(`/soulsync/chat/${match._id}`, { replace: true });
                    }
                }
            } catch (err) {
                console.error('Failed to resolve existing conversation', err);
            } finally {
                setResolving(false);
            }
        };

        resolveExistingConversation();
        // eslint-disable-next-line
    }, [targetUserId, communityId, groupId]);

    useEffect(() => {
        if (conversations.length === 0) {
            fetchSuggestedProfiles();
        }
        // eslint-disable-next-line
    }, [conversations.length]);

    const handleSelectConversation = (id) => {
        navigate(`/soulsync/chat/${id}`);
    };

    const handleStartChatFromSuggestion = (profileId) => {
        navigate(`/soulsync/chat?userId=${profileId}`);
    };

    // Called by ChatWindow when a new conversation was created (first message sent)
    const handleConversationCreated = useCallback(() => {
        fetchConversations();
    }, [fetchConversations]);

    return (
        <div className="theme-soulsync bg-background text-text font-sans h-[calc(100vh-64px)] p-4 sm:p-8 md:p-12 mb-0 pb-8 flex flex-col">
            <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col animate-fade-in mt-2 h-full">
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-divider shrink-0">
                    <Link to="/soulsync" className="text-sm font-bold tracking-widest uppercase opacity-60 hover:opacity-100 hover:text-primary transition-all duration-300">
                        &larr; Back to Hub
                    </Link>
                </div>

                <div className="flex-1 overflow-hidden border border-divider rounded-[24px] bg-surface shadow-soft flex">
                    {/* Conversations Sidebar */}
                    <div className={`${(conversationId || targetUserId) ? 'hidden md:flex' : 'flex'} w-full md:w-1/3 border-r border-divider flex-col bg-soft-surface`}>
                        <div className="p-8 border-b border-divider shrink-0">
                            <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2 block">Messaging</span>
                            <h2 className="font-serif text-3xl text-primary">Active Chats.</h2>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            <ConversationList
                                conversations={conversations}
                                activeConversationId={conversationId}
                                onSelectConversation={handleSelectConversation}
                                suggestedProfiles={suggestedProfiles}
                                onStartChatFromSuggestion={handleStartChatFromSuggestion}
                                onRefresh={fetchConversations}
                            />
                        </div>
                    </div>

                    {/* Chat Window Area */}
                    <div className={`${(!conversationId && !targetUserId) ? 'hidden md:flex' : 'flex'} flex-1 flex-col bg-surface`}>
                        {resolving ? (
                            <div className="flex-1 flex items-center justify-center font-serif text-xl italic text-text-muted">
                                Opening chat...
                            </div>
                        ) : (
                            <ChatWindow
                                conversationId={conversationId}
                                targetUserId={targetUserId}
                                onConversationCreated={handleConversationCreated}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatPage;
