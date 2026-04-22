import { useState, useCallback, useRef, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';

const BASE_URL = '/api/soulsync/nexia';

// ─── Client-side skill cache (no extra API calls for repeat requests) ─────────
// Key: `${skill}:${cacheKey}` — Value: { suggestions, ts }
const SKILL_CACHE = new Map();
const SKILL_TTL_MS = 30 * 60 * 1000; // 30 minutes

const getCached = (key) => {
    const entry = SKILL_CACHE.get(key);
    if (!entry) return null;
    if (Date.now() - entry.ts > SKILL_TTL_MS) { SKILL_CACHE.delete(key); return null; }
    return entry.suggestions;
};
const setCache = (key, suggestions) => SKILL_CACHE.set(key, { suggestions, ts: Date.now() });

/**
 * Resolves a human-readable "current page" label from the router location.
 * Also reads sessionStorage for the last Soul Sync page the user was on.
 */
const resolveCurrentPage = (pathname, searchParams) => {
    // Check sessionStorage for rich last-page info (written by SoulSync pages)
    try {
        const stored = sessionStorage.getItem('soulsync_last_page');
        if (stored) {
            const { page, detail, ts } = JSON.parse(stored);
            // Only trust it if set within the last 30 minutes
            if (ts && Date.now() - ts < 30 * 60 * 1000) {
                return detail ? `${page} (${detail})` : page;
            }
        }
    } catch (_) {}

    // Fallback to route
    if (pathname.includes('/soulsync/discover')) return 'Discover / Swipe';
    if (pathname.includes('/soulsync/chat/')) return 'In a conversation';
    if (pathname.includes('/soulsync/chat')) return 'Chat list';
    if (pathname.includes('/soulsync/connections')) return 'Connection Journal Feed';
    if (pathname.includes('/soulsync/nexia')) return 'Nexia AI companion page';
    if (pathname.includes('/soulsync/profile')) return 'Profile';
    if (pathname.includes('/soulsync/music')) return 'Music page';
    if (pathname.includes('/soulsync')) return 'Soul-Sync Hub';
    return 'SLIITNEX';
};

/**
 * useNexia — manages persistent Nexia AI sessions with auto-load support
 * and live Soul Sync context awareness.
 */
export const useNexia = () => {
    const { token, user } = useSelector(state => state.auth);
    const location = useLocation();

    const [sessions, setSessions] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sessionsLoading, setSessionsLoading] = useState(false);
    const [error, setError] = useState(null);

    // Live Soul Sync context state
    const [soulSyncContext, setSoulSyncContext] = useState(null);
    const [contextLoading, setContextLoading] = useState(false);

    const abortRef = useRef(null);
    const initialLoadRef = useRef(false);
    const contextIntervalRef = useRef(null);

    // ── Fetch live Soul Sync context ─────────────────────────────────────────

    const fetchSoulSyncContext = useCallback(async () => {
        if (!token) return;
        setContextLoading(true);
        try {
            const res = await fetch(`${BASE_URL}/context`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setSoulSyncContext(data);
            }
        } catch (err) {
            console.warn('[Nexia] Failed to fetch Soul Sync context:', err.message);
        } finally {
            setContextLoading(false);
        }
    }, [token]);

    // Fetch context on mount and refresh every 60 seconds
    useEffect(() => {
        if (!token) return;
        fetchSoulSyncContext();
        contextIntervalRef.current = setInterval(fetchSoulSyncContext, 60_000);
        return () => clearInterval(contextIntervalRef.current);
    }, [token, fetchSoulSyncContext]);

    // ── Load a specific session's messages ───────────────────────────────────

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

    // ── Fetch sessions list ──────────────────────────────────────────────────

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

    // ── Build full context payload ────────────────────────────────────────────

    const buildContext = useCallback(() => {
        const ctx = {
            currentPage: resolveCurrentPage(location.pathname, location.search),
        };

        // Profile fields from redux store (fast, no API call needed)
        if (user) {
            ctx.firstName = user.firstName;
            ctx.year = user.year;
            ctx.faculty = user.faculty;
            ctx.interests = user.interests;
            ctx.relationshipGoals = user.relationshipGoals;
        }

        // Live Soul Sync stats from context fetch
        if (soulSyncContext) {
            ctx.soulSyncStats = soulSyncContext.soulSyncStats;
            // If profile from context is richer, use it
            if (soulSyncContext.profile && !ctx.year) {
                Object.assign(ctx, soulSyncContext.profile);
            }
        }

        return ctx;
    }, [user, location, soulSyncContext]);

    // ── Send message ─────────────────────────────────────────────────────────

    const sendMessage = useCallback(async (text) => {
        if (!text.trim() || loading || !token) return;

        const userMsg = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: text.trim(),
            timestamp: new Date().toISOString(),
        };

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

    // ── Create new session ───────────────────────────────────────────────────

    const createNewSession = useCallback(() => {
        initialLoadRef.current = true;
        setCurrentSessionId(null);

        // Build a personalised greeting using live context
        const firstName = user?.firstName || '';
        const stats = soulSyncContext?.soulSyncStats;

        let greeting = `Hi${firstName ? `, ${firstName}` : ''} — I'm Nexia, your Soul-Sync companion.`;

        if (stats) {
            if (stats.totalUnread > 0) {
                const top = stats.unreadConversations?.[0];
                greeting += ` You have ${stats.totalUnread} unread message${stats.totalUnread > 1 ? 's' : ''}${top ? ` — ${top.unread} from ${top.name}` : ''}. `;
            } else if (stats.unmessagedMatches?.length > 0) {
                const m = stats.unmessagedMatches[0];
                greeting += ` You matched with ${m.name}${m.daysSince ? ` ${m.daysSince} day${m.daysSince > 1 ? 's' : ''} ago` : ''} but haven't sent a message yet. `;
            } else if (stats.matchCount > 0) {
                greeting += ` You have ${stats.matchCount} match${stats.matchCount > 1 ? 'es' : ''} on Soul-Sync. `;
            }
        }

        greeting += `\n\nWhat's on your mind?`;

        setMessages([{
            id: 'nexia-intro',
            role: 'assistant',
            content: greeting,
            timestamp: new Date().toISOString(),
        }]);
        setError(null);
    }, [user, soulSyncContext]);

    // ── Pin / Delete ─────────────────────────────────────────────────────────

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

    // ── Call a Social Coach skill ─────────────────────────────────────────────
    // skill: 'opener' | 'reply' | 'bio'
    // payload: skill-specific data (matchId, messages, etc.)
    // cacheKey: a stable string to key the cache on (match ID for opener, 'bio' for bio, null for reply)
    const [skillLoading, setSkillLoading] = useState(false);
    const [skillError, setSkillError] = useState(null);

    const callSkill = useCallback(async (skill, payload = {}, cacheKey = null) => {
        if (!token) return null;

        // Check cache first
        const fullKey = cacheKey ? `${skill}:${cacheKey}` : null;
        if (fullKey) {
            const cached = getCached(fullKey);
            if (cached) {
                console.log(`[Nexia Skill] Cache hit for ${fullKey}`);
                return { suggestions: cached, fromCache: true };
            }
        }

        setSkillLoading(true);
        setSkillError(null);
        try {
            const res = await fetch(`${BASE_URL}/skill`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ skill, payload }),
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.message || 'Skill failed.');

            if (fullKey) setCache(fullKey, data.suggestions);
            return { suggestions: data.suggestions, isFallback: data.isFallback, fromCache: false };
        } catch (err) {
            setSkillError(err.message);
            return null;
        } finally {
            setSkillLoading(false);
        }
    }, [token]);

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
        deleteSession,
        // Context
        soulSyncContext,
        contextLoading,
        fetchSoulSyncContext,
        // Skills
        callSkill,
        skillLoading,
        skillError,
    };
};
