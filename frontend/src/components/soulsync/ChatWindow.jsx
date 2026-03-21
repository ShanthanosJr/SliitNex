import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useChatSocket } from '../../hooks/useChatSocket';
import { useSoulSync } from '../../hooks/useSoulSync';

const ChatWindow = ({ conversationId }) => {
    const { user } = useSelector(state => state.auth);
    const { apiCall } = useSoulSync();

    const [conversation, setConversation] = useState(null);
    const [msgInput, setMsgInput] = useState('');
    const messagesEndRef = useRef(null);

    const { messages, loadInitialMessages, typingUsers, emitTyping } = useChatSocket(conversationId);

    // Initial Fetch
    useEffect(() => {
        if (!conversationId) return;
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
    }, [conversationId, apiCall, loadInitialMessages]);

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
            await apiCall(`/conversations/${conversationId}/message`, 'POST', {
                content: msgInput.trim(),
                receiverId: partner._realId || partner._id
            });
            setMsgInput('');
            emitTyping(false);
        } catch (err) {
            console.error(err);
        }
    };

    if (!conversationId) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center opacity-50 space-y-4">
                <span className="text-6xl mb-4">💬</span>
                <p className="font-bold text-xl">Select a conversation to start chatting</p>
                <p className="text-sm">Or head to the matches page to find new connections.</p>
            </div>
        );
    }

    if (!conversation) {
        return <div className="flex-1 flex items-center justify-center">Loading...</div>;
    }

    const partner = conversation.participants.find(p => p._id !== user._id);

    return (
        <div className="flex-1 flex flex-col h-full bg-surface/50 relative">
            {/* Header */}
            <div className="p-4 border-b border-border bg-background flex items-center justify-between shadow-sm z-10">
                <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary overflow-hidden">
                        {partner?.profilePicture ? <img src={partner.profilePicture} alt="Avatar" className="w-full h-full object-cover" /> : partner?.firstName[0]}
                    </div>
                    <span className="font-black text-lg">{partner?.firstName} {partner?.lastName}</span>
                </div>
                {user.isIncognito && (
                    <span className="bg-primary/20 text-primary text-xs font-bold px-2 py-1 rounded-md">👻 You are Incognito</span>
                )}
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {messages.map((msg, i) => {
                    const isMe = msg.sender === user._id;
                    return (
                        <div key={msg._id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] p-3 rounded-2xl shadow-sm ${isMe ? 'bg-primary text-background rounded-tr-none' : 'bg-surface border border-border text-text rounded-tl-none'}`}>
                                <p className="text-sm">{msg.content}</p>
                            </div>
                        </div>
                    );
                })}

                {typingUsers.size > 0 && Array.from(typingUsers).filter(id => id !== user._id).map(id => (
                    <div key={id} className="flex justify-start">
                        <div className="max-w-[75%] p-3 rounded-2xl bg-surface border border-border text-text rounded-tl-none italic opacity-60 text-xs">
                            Typing...
                        </div>
                    </div>
                ))}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-4 bg-background border-t border-border flex items-center space-x-2">
                <input
                    type="text"
                    className="flex-1 bg-surface border border-border rounded-full px-6 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    placeholder="Type a secure message..."
                    value={msgInput}
                    onChange={(e) => {
                        setMsgInput(e.target.value);
                        emitTyping(e.target.value.length > 0);
                    }}
                    onBlur={() => emitTyping(false)}
                />
                <button type="submit" disabled={!msgInput.trim()} className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-background hover:opacity-90 transition-opacity disabled:opacity-50">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                    </svg>
                </button>
            </form>
        </div>
    );
};

export default ChatWindow;
