import { useEffect, useRef, useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';

export const useChatSocket = (conversationId) => {
    const { token } = useSelector((state) => state.auth);
    const socketRef = useRef();
    const [messages, setMessages] = useState([]);
    const [typingUsers, setTypingUsers] = useState(new Set());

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
    }, [token]);

    // Handle joining conversations when conversationId changes
    useEffect(() => {
        if (socketRef.current && conversationId) {
            socketRef.current.emit('join_conversation', conversationId);
        }
    }, [conversationId]);

    const loadInitialMessages = useCallback((initialMessages) => {
        setMessages(initialMessages);
    }, []);

    const sendMessageSocket = useCallback((message) => {
        // Fallback or optimistic UI can be placed here
        // The actual emission is driven by the backend when POST /api/.../message is hit
        // but can optionally emit here directly.
    }, []);

    const emitTyping = useCallback((isTyping) => {
        if (socketRef.current && conversationId) {
            socketRef.current.emit('typing', { conversationId, isTyping });
        }
    }, [conversationId]);

    return { messages, typingUsers, loadInitialMessages, emitTyping };
};
