import { useEffect, useRef, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';

export const useChatSocket = (conversationId, { onNewConversation } = {}) => {
    const { token } = useSelector((state) => state.auth);
    const socketRef = useRef();
    const [messages, setMessages] = useState([]);
    const [typingUsers, setTypingUsers] = useState(new Set());

    // Stable callback ref so we don't re-run the socket effect on callback changes
    const onNewConversationRef = useRef(onNewConversation);
    useEffect(() => { onNewConversationRef.current = onNewConversation; }, [onNewConversation]);

    useEffect(() => {
        if (!token) return;

        socketRef.current = io('http://localhost:5001', {
            auth: { token }
        });

        socketRef.current.on('connect', () => {
            console.log('Chat Socket Connected');
            if (conversationId) {
                socketRef.current.emit('join_conversation', conversationId);
            }
        });

        socketRef.current.on('receive_message', (message) => {
            setMessages((prev) => [...prev, message]);
        });

        // When a new conversation is created for the current user (as recipient)
        socketRef.current.on('new_conversation_refresh', () => {
            if (onNewConversationRef.current) {
                onNewConversationRef.current();
            }
        });

        socketRef.current.on('message_reaction', ({ messageId, reaction }) => {
            setMessages((prev) => prev.map(msg =>
                msg._id === messageId
                    ? { ...msg, reactions: [...(msg.reactions || []), reaction] }
                    : msg
            ));
        });

        socketRef.current.on('message_reaction_removed', ({ messageId, userId, emoji }) => {
            setMessages((prev) => prev.map(msg =>
                msg._id === messageId
                    ? {
                        ...msg,
                        reactions: (msg.reactions || []).filter(r =>
                            !(r.userId === userId && r.emoji === emoji)
                        )
                    }
                    : msg
            ));
        });

        socketRef.current.on('participant_typing', ({ userId, isTyping }) => {
            setTypingUsers(prev => {
                const next = new Set(prev);
                if (isTyping) next.add(userId);
                else next.delete(userId);
                return next;
            });
        });

        return () => {
            socketRef.current.disconnect();
        };
        // Only re-connect when token changes
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    // Handle joining conversations when conversationId changes
    useEffect(() => {
        if (socketRef.current && conversationId) {
            socketRef.current.emit('join_conversation', conversationId);
        }
    }, [conversationId]);

    const loadInitialMessages = useCallback((initialMessages) => {
        setMessages(initialMessages || []);
    }, []);

    const emitTyping = useCallback((isTyping) => {
        if (socketRef.current && conversationId) {
            socketRef.current.emit('typing', { conversationId, isTyping });
        }
    }, [conversationId]);

    return { messages, typingUsers, loadInitialMessages, emitTyping, socketRef };
};
