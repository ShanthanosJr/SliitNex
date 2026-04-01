import { useState, useCallback, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';

const BASE_URL = '/api/soulsync/nexia';

/**
 * useNexia — manages persistent Nexia AI sessions with auto-load support.
 */
export const useNexia = () => {
    const { token, user } = useSelector(state => state.auth);

    const [sessions, setSessions] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sessionsLoading, setSessionsLoading] = useState(false);
    const [error, setError] = useState(null);
    
    const abortRef = useRef(null);
    const initialLoadRef = useRef(false);

    // Load a specific session's messages
    const loadSession = useCallback(async (id) => {
        if (!id || !token) return;
        setLoading(true);
        setCurrentSessionId(id);
        try {
            const res = await fetch(`${BASE_URL}/sessions/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                // Map DB messages to UI format
                const mapped = data.session.messages.map((m, idx) => ({
                    id: `${id}-${idx}`,
                    role: m.role,
                    content: m.content,
                    timestamp: m.timestamp,
                    isFallback: m.isFallback,
                    isError: m.isError
                }));
                setMessages(mapped);
                setError(null);
            }
        } catch (err) {
            setError('Failed to load history.');
        } finally {
            setLoading(false);
        }
    }, [token]);

    // Fetch sessions list
    const fetchSessions = useCallback(async () => {
        if (!token) return;
        setSessionsLoading(true);
        try {
            const res = await fetch(`${BASE_URL}/sessions`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setSessions(data.sessions);
                
                // Auto-load the most recent session on first visit
                if (!initialLoadRef.current && data.sessions.length > 0 && !currentSessionId) {
                    initialLoadRef.current = true;
                    loadSession(data.sessions[0]._id);
                }
            }
        } catch (err) {
            console.error('Failed to fetch sessions:', err);
        } finally {
            setSessionsLoading(false);
        }
    }, [token, currentSessionId, loadSession]);

    useEffect(() => {
        if (token) fetchSessions();
    }, [token, fetchSessions]);

    const buildContext = useCallback(() => {
        if (!user) return {};
        return {
            year: user.year,
            faculty: user.faculty,
            interests: user.interests,
            relationshipGoals: user.relationshipGoals,
        };
    }, [user]);

    const sendMessage = useCallback(async (text) => {
        if (!text.trim() || loading || !token) return;

        const userMsg = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: text.trim(),
            timestamp: new Date().toISOString(),
        };

        // Optimistically append user message
        setMessages(prev => [...prev, userMsg]);
        setLoading(true);
        setError(null);

        try {
            abortRef.current = new AbortController();
            const res = await fetch(`${BASE_URL}/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content })),
                    context: buildContext(),
                    sessionId: currentSessionId
                }),
                signal: abortRef.current.signal,
            });

            const data = await res.json();
            if (!data.success) throw new Error(data.message || 'Nexia is unavailable.');

            const nexiaMsg = {
                id: `nexia-${Date.now()}`,
                role: 'assistant',
                content: data.reply,
                timestamp: data.timestamp || new Date().toISOString(),
                isFallback: data.mock || false,
            };

            setMessages(prev => [...prev, nexiaMsg]);
            
            // If this was a new session, update state
            if (!currentSessionId && data.sessionId) {
                setCurrentSessionId(data.sessionId);
                fetchSessions();
            } else {
                setSessions(prev => prev.map(s => 
                    s._id === currentSessionId 
                        ? { ...s, lastMessage: data.reply.slice(0, 60), updatedAt: new Date().toISOString() }
                        : s
                ));
            }
        } catch (err) {
            if (err.name === 'AbortError') return;
            setError(err.message);
            setMessages(prev => [...prev, {
                id: `err-${Date.now()}`,
                role: 'assistant',
                content: "I couldn't connect right now. Give me a moment and try again.",
                timestamp: new Date().toISOString(),
                isError: true,
            }]);
        } finally {
            setLoading(false);
        }
    }, [messages, loading, token, buildContext, currentSessionId, fetchSessions]);

    const createNewSession = useCallback(() => {
        initialLoadRef.current = true; // Block auto-load if manually creating new
        setCurrentSessionId(null);
        setMessages([
            {
                id: 'nexia-intro',
                role: 'assistant',
                content: `Hi, I'm Nexia — your Soul-Sync companion. Start a fresh conversation with me! What's on your mind?`,
                timestamp: new Date().toISOString(),
            },
        ]);
        setError(null);
    }, []);

    const togglePin = useCallback(async (id) => {
        try {
            const res = await fetch(`${BASE_URL}/sessions/${id}/pin`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setSessions(prev => 
                    prev.map(s => s._id === id ? { ...s, isPinned: data.isPinned } : s)
                        .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0) || new Date(b.updatedAt) - new Date(a.updatedAt))
                );
            }
        } catch (err) {
            console.error('Pin failed:', err);
        }
    }, [token]);

    const deleteSession = useCallback(async (id) => {
        try {
            const res = await fetch(`${BASE_URL}/sessions/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setSessions(prev => prev.filter(s => s._id !== id));
                if (currentSessionId === id) createNewSession();
            }
        } catch (err) {
            console.error('Delete failed:', err);
        }
    }, [token, currentSessionId, createNewSession]);

    return { 
        sessions, 
        currentSessionId, 
        messages, 
        loading, 
        sessionsLoading,
        error, 
        sendMessage, 
        createNewSession,
        loadSession,
        togglePin,
        deleteSession
    };
};
