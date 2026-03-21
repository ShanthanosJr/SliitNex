import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSoulSync } from '../../hooks/useSoulSync';
import ConversationList from '../../components/soulsync/ConversationList';
import ChatWindow from '../../components/soulsync/ChatWindow';

const ChatPage = () => {
    const { conversationId } = useParams();
    const navigate = useNavigate();
    const { apiCall } = useSoulSync();
    const [conversations, setConversations] = useState([]);

    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        try {
            const data = await apiCall('/conversations');
            setConversations(data.conversations);
        } catch (err) {
            console.error('Failed to load conversations', err);
        }
    };

    const handleSelectConversation = (id) => {
        navigate(`/soulsync/chat/${id}`);
    };

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-6 animate-fade-in h-[calc(100vh-100px)] flex flex-col">
            <Link to="/soulsync" className="text-primary hover:underline font-bold mb-4 inline-block">&larr; Back to Hub</Link>

            <div className="flex-1 flex overflow-hidden border border-border rounded-xl bg-surface shadow-xl">
                {/* Conversations Sidebar */}
                <div className={`${conversationId ? 'hidden md:block' : 'block'} w-full md:w-1/3 border-r border-border overflow-y-auto bg-background`}>
                    <div className="p-4 border-b border-border sticky top-0 bg-background z-10">
                        <h2 className="font-black text-xl">Active Chats</h2>
                    </div>
                    <ConversationList
                        conversations={conversations}
                        activeConversationId={conversationId}
                        onSelectConversation={handleSelectConversation}
                    />
                </div>

                {/* Chat Window Area */}
                <div className={`${!conversationId ? 'hidden md:flex' : 'flex'} flex-1`}>
                    <ChatWindow conversationId={conversationId} />
                </div>
            </div>
        </div>
    );
};

export default ChatPage;
