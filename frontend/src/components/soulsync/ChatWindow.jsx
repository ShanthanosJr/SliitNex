import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useChatSocket } from '../../hooks/useChatSocket';
import { useSoulSync } from '../../hooks/useSoulSync';

const ChatWindow = ({ conversationId, targetUserId }) => {
    const { user } = useSelector(state => state.auth);
    const { apiCall } = useSoulSync();

    const [conversation, setConversation] = useState(null);
    const [msgInput, setMsgInput] = useState('');
    const messagesEndRef = useRef(null);

    const { messages, loadInitialMessages, typingUsers, emitTyping } = useChatSocket(conversationId);

    // Initial Fetch
    useEffect(() => {
        if (!conversationId && !targetUserId) return;
        
        if (!conversationId && targetUserId) {
            // Fetch partner profile to mock local conversation data
            const loadPartner = async () => {
                try {
                    const data = await apiCall(`/profile/${targetUserId}`);
                    if (data.success) {
                        setConversation({
                            participants: [user, data.profile]
                        });
                    }
                } catch(e) { console.error('Failed to resolve target ID', e); }
            };
            loadPartner();
            return;
        }

        const loadChat = async () => {
            try {
                const data = await apiCall(`/conversations/${conversationId}`);
                setConversation(data.conversation);
                loadInitialMessages(data.messages);
                scrollToBottom();
            } catch (err) {
                console.error("Failed to load conversation", err);
            }
        };
        loadChat();
    }, [conversationId, targetUserId, apiCall, loadInitialMessages, user]);

    useEffect(() => {
        scrollToBottom();
    }, [messages, typingUsers]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!msgInput.trim()) return;

        // Partner ID logic
        let partner = {};
        if (conversation && conversation.participants) {
            partner = conversation.participants.find(p => String(p._id) !== String(user?._id)) || conversation.participants[0] || {};
        }

        try {
            const apiEndpoint = conversationId ? `/conversations/${conversationId}/message` : `/conversations/message`;
            
            const res = await apiCall(apiEndpoint, 'POST', {
                content: msgInput.trim(),
                receiverId: partner._realId || partner._id || targetUserId
            });
            setMsgInput('');
            emitTyping(false);
            
            if (!conversationId && res.conversationId) {
                // Instantly pivot user to the new permanent URL thread
                window.location.href = `/soulsync/chat/${res.conversationId}`;
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (!conversationId && !targetUserId) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
                <p className="font-serif text-3xl md:text-4xl text-text-muted italic">Select a conversation.</p>
                <p className="text-text-secondary font-light max-w-sm">Or head back to the matches collection to find new connections.</p>
            </div>
        );
    }

    if (!conversation) {
        return <div className="flex-1 flex items-center justify-center font-serif text-xl italic text-text-muted">Loading...</div>;
    }

    const partner = conversation.participants.find(p => p._id !== user._id) || conversation.participants[0];

    return (
        <div className="flex-1 flex flex-col h-full relative">
            {/* Header */}
            <div className="p-8 border-b border-divider bg-surface flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-soft-surface shadow-sm flex items-center justify-center font-serif text-accent text-2xl overflow-hidden">
                        {partner?.profilePicture ? <img src={partner.profilePicture} alt="Avatar" className="w-full h-full object-cover" /> : partner?.firstName[0]}
                    </div>
                    <span className="font-serif text-2xl text-primary">{partner?.firstName} {partner?.lastName}</span>
                </div>
                {user.isIncognito && (
                    <span className="text-[10px] uppercase tracking-widest bg-transparent border border-divider text-text-secondary px-3 py-1 rounded-full">Incognito</span>
                )}
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-surface">
                {messages.map((msg, i) => {
                    const isMe = msg.sender === user._id;
                    return (
                        <div key={msg._id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] px-6 py-4 rounded-[20px] shadow-sm ${isMe ? 'bg-primary text-background rounded-tr-sm' : 'bg-soft-surface text-text rounded-tl-sm'}`}>
                                <p className="text-sm font-light leading-relaxed">{msg.content}</p>
                            </div>
                        </div>
                    );
                })}

                {typingUsers.size > 0 && Array.from(typingUsers).filter(id => id !== user._id).map(id => (
                    <div key={id} className="flex justify-start">
                        <div className="max-w-[75%] px-6 py-4 rounded-[20px] bg-soft-surface text-text-muted rounded-tl-sm italic text-xs font-serif">
                            Typing...
                        </div>
                    </div>
                ))}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-6 bg-surface border-t border-divider flex items-end space-x-4 shrink-0">
                <textarea
                    rows="1"
                    className="flex-1 bg-transparent border-b border-divider px-2 py-3 focus:outline-none focus:border-primary text-text placeholder-text-muted transition-colors font-light resize-none overflow-hidden"
                    placeholder="Type a secure message..."
                    value={msgInput}
                    onChange={(e) => {
                        setMsgInput(e.target.value);
                        emitTyping(e.target.value.length > 0);
                    }}
                    onBlur={() => emitTyping(false)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSend(e);
                        }
                    }}
                />
                <button type="submit" disabled={!msgInput.trim()} className="mb-2 px-6 py-2 rounded-[16px] bg-primary text-background text-xs uppercase tracking-widest font-bold hover:shadow-strong transition-all duration-300 disabled:opacity-50 disabled:shadow-none">
                    Send
                </button>
            </form>
        </div>
    );
};

export default ChatWindow;
