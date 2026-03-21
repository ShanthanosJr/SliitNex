import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';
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

    // Default suggested profiles for empty state
    const [suggestedProfiles, setSuggestedProfiles] = useState([]);

    async function fetchConversations() {
        try {
            const data = await apiCall('/conversations');
            setConversations(data.conversations);
        } catch (err) {
            console.error('Failed to load conversations', err);
        }
    };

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
    };

    useEffect(() => {
        fetchConversations();
        if (conversations.length === 0) {
            fetchSuggestedProfiles();
        }
        // eslint-disable-next-line
    }, []);

    const handleSelectConversation = (id) => {
        navigate(`/soulsync/chat/${id}`);
    };

    const handleStartChatFromSuggestion = (profileId) => {
        navigate(`/soulsync/chat?userId=${profileId}`);
    };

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
                            />
                        </div>
                    </div>

                    {/* Chat Window Area */}
                    <div className={`${(!conversationId && !targetUserId) ? 'hidden md:flex' : 'flex'} flex-1 flex-col bg-surface`}>
                        <ChatWindow conversationId={conversationId} targetUserId={targetUserId} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatPage;
