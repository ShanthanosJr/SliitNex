import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useNexia } from '../../hooks/useNexia';

// ─── Animations ───────────────────────────────────────────────────────────────
const msgVariants = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.25, 1, 0.5, 1] } },
};

const NexiaPage = () => {
    const { user } = useSelector(state => state.auth);
    const {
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
    } = useNexia();

    const [draft, setDraft] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile drawer state
    const bottomRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const handleSend = () => {
        if (!draft.trim() || loading) return;
        sendMessage(draft);
        setDraft('');
        if (inputRef.current) {
            inputRef.current.style.height = 'auto';
            inputRef.current.focus();
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const pinnedSessions = sessions.filter(s => s.isPinned);
    const recentSessions = sessions.filter(s => !s.isPinned);

    return (
        <div className="theme-soulsync bg-background text-text font-sans h-[calc(100vh-64px)] flex overflow-hidden">

            {/* ── Root Layout: 3-Part Shelled Workspace ─────────────────────── */}
            <div className="flex-1 h-full pt-4 pb-6 px-4 lg:px-8 overflow-hidden">
                <div className="mx-auto max-w-5xl h-full flex flex-col rounded-3xl bg-soft-surface/80 border border-divider/40 shadow-[0_24px_80px_rgba(0,0,0,0.10)] overflow-hidden backdrop-blur-2xl relative">

                    <div className="flex flex-1 overflow-hidden">

                        {/* ── Left: Internal Shell Sidebar (History) ─────────────────── */}
                        <aside className="hidden lg:flex flex-col w-72 border-r border-divider/40 bg-background/80 shrink-0">
                            <div className="p-6">
                                <button
                                    onClick={createNewSession}
                                    className="w-full py-2.5 px-4 rounded-xl bg-primary text-background text-[13px] font-bold uppercase tracking-widest hover:opacity-90 transition-all shadow-sm flex items-center justify-center gap-2"
                                >
                                    <span>New Chat</span>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14" /></svg>
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto px-4 space-y-8 scrollbar-hide pb-6">
                                {pinnedSessions.length > 0 && (
                                    <div className="space-y-2">
                                        <p className="px-2 text-[9px] font-bold uppercase tracking-widest text-text-muted/60">Pinned</p>
                                        {pinnedSessions.map(s => (
                                            <SessionLink
                                                key={s._id}
                                                session={s}
                                                active={currentSessionId === s._id}
                                                onSelect={() => loadSession(s._id)}
                                                onPin={() => togglePin(s._id)}
                                                onDelete={() => deleteSession(s._id)}
                                            />
                                        ))}
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <p className="px-2 text-[9px] font-bold uppercase tracking-widest text-text-muted/60">Recent Activity</p>
                                    {recentSessions.map(s => (
                                        <SessionLink
                                            key={s._id}
                                            session={s}
                                            active={currentSessionId === s._id}
                                            onSelect={() => loadSession(s._id)}
                                            onPin={() => togglePin(s._id)}
                                            onDelete={() => deleteSession(s._id)}
                                        />
                                    ))}
                                    {sessions.length === 0 && !sessionsLoading && (
                                        <div className="px-4 py-8 text-center text-[11px] text-text-muted/60 italic leading-relaxed">No history found.</div>
                                    )}
                                </div>
                            </div>

                            <div className="p-6 border-t border-divider/40">
                                <Link to="/soulsync" className="text-[10px] font-bold uppercase tracking-[0.18em] text-text hover:text-primary transition-colors">
                                    ← Back to Hub
                                </Link>
                            </div>
                        </aside>

                        {/* ── Center: Conversation Workspace ─────────────────────────── */}
                        <main className="flex-1 flex flex-col relative h-full bg-transparent overflow-hidden">

                            {/* ── Hero Header Design ─────────────────────────────── */}
                            <header className="flex items-center justify-between px-6 lg:px-10 py-4 border-b border-divider/40 bg-background/90 backdrop-blur-xl shrink-0 z-20">
                                <div className="flex items-center gap-5">
                                    {/* Mobile Menu Icon Toggle */}
                                    <button
                                        onClick={() => setSidebarOpen(true)}
                                        className="lg:hidden p-2 -ml-2 text-text-muted hover:text-primary"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
                                    </button>

                                    <div className="flex items-center gap-4">
                                        <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-2xl bg-surface border border-divider/70 flex items-center justify-center text-primary font-serif text-xl shadow-sm select-none">✦</div>
                                        <div className="flex flex-col">
                                            <h1 className="text-lg lg:text-xl font-serif text-primary leading-none tracking-tight">Nexia AI</h1>
                                            <p className="text-[10px] text-text-muted uppercase tracking-[0.18em] mt-1 font-bold">Soul-Sync AI Companion</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex flex-col items-end mr-2 text-right">
                                        <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{user?.firstName}</p>
                                        <p className="text-[8px] text-text-muted font-bold opacity-80 uppercase tracking-tighter">Authorized User</p>
                                    </div>
                                    <div className="w-9 h-9 rounded-full bg-soft-surface border border-divider/40 overflow-hidden shadow-sm flex items-center justify-center font-serif text-primary text-sm">
                                        {user?.profilePicture ? <img src={user.profilePicture} alt="User" className="w-full h-full object-cover" /> : user?.firstName?.[0]}
                                    </div>
                                </div>
                            </header>

                            {/* ── Message Thread Workspace ───────────────────────────── */}
                            <div className="flex-1 overflow-y-auto px-4 lg:px-10 py-6 lg:py-8 scroll-smooth scrollbar-hide">
                                <div className="max-w-3xl mx-auto space-y-6 lg:space-y-8">
                                    <AnimatePresence initial={false}>
                                        {messages.map((msg, i) => {
                                            const isNexia = msg.role === 'assistant';
                                            return (
                                                <motion.div
                                                    key={msg.id || i}
                                                    variants={msgVariants}
                                                    initial="hidden"
                                                    animate="show"
                                                    className={`flex gap-4 lg:gap-5 ${isNexia ? '' : 'flex-row-reverse'}`}
                                                >
                                                    {/* Avatar / Point Indicator */}
                                                    <div className={`shrink-0 w-9 h-9 lg:w-10 lg:h-10 rounded-2xl flex items-center justify-center font-serif text-lg select-none shadow-sm transition-all overflow-hidden
                                                        ${isNexia ? 'bg-surface border border-divider/70 text-primary' : 'bg-primary text-background'}`}>
                                                        {isNexia ? '✦' : (user?.profilePicture ? <img src={user.profilePicture} alt="U" className="w-full h-full object-cover" /> : user?.firstName?.[0] || 'U')}
                                                    </div>

                                                    {/* Content Bubble (Solid Contrast) */}
                                                    <div className={`max-w-[85%] lg:max-w-[78%] flex flex-col gap-2 ${isNexia ? '' : 'items-end'}`}>
                                                        <div className={`px-5 lg:px-6 py-4 text-[15px] md:text-[16px] leading-relaxed font-normal whitespace-pre-wrap tracking-wide
                                                            ${isNexia
                                                                ? 'bg-soft-surface text-text border border-divider/40 rounded-2xl lg:rounded-3xl rounded-tl-sm lg:rounded-tl-sm shadow-sm'
                                                                : 'bg-primary text-background rounded-2xl lg:rounded-3xl rounded-tr-sm lg:rounded-tr-sm shadow-md'}`}>
                                                            {msg.content}
                                                        </div>
                                                        <div className="flex items-center gap-2 px-1">
                                                            <span className="text-[11px] font-bold text-text-muted uppercase tracking-widest leading-none">{isNexia ? 'Nexia' : 'You'}</span>
                                                            <span className="w-0.5 h-0.5 rounded-full bg-divider" />
                                                            <span className="text-[11px] text-text-muted font-bold">
                                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </AnimatePresence>

                                    {loading && <AIThinkingIndicator />}
                                    <div ref={bottomRef} className="h-6" />
                                </div>
                            </div>

                            {/* ── Docked Shell Footer: Fixed Input Bar ─────────────────────── */}
                            <footer className="border-t border-divider/40 bg-background/90 backdrop-blur-xl px-4 lg:px-10 py-4 lg:py-6 shrink-0 z-20">
                                <div className="max-w-3xl mx-auto">
                                    {error && (
                                        <p className="text-center text-xs text-red-500 font-medium mb-3 bg-red-50 py-2 rounded-xl border border-red-100">{error}</p>
                                    )}
                                    <div className="bg-soft-surface/90 border border-divider/60 rounded-2xl flex items-end gap-3 px-4 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.10)] focus-within:border-primary/40 transition-colors">
                                        <textarea
                                            ref={inputRef}
                                            value={draft}
                                            onChange={e => {
                                                setDraft(e.target.value);
                                                e.target.style.height = 'auto';
                                                e.target.style.height = `${e.target.scrollHeight}px`;
                                            }}
                                            onKeyDown={handleKeyDown}
                                            placeholder="Message Nexia..."
                                            rows={1}
                                            disabled={loading}
                                            className="flex-1 bg-transparent px-2 py-2.5 text-[15px] lg:text-[16px] text-text placeholder-text-muted/90 resize-none outline-none font-normal leading-relaxed max-h-40 scrollbar-hide"
                                        />
                                        <button
                                            onClick={handleSend}
                                            disabled={!draft.trim() || loading}
                                            className="w-10 h-10 shrink-0 bg-primary text-background rounded-xl flex items-center justify-center disabled:opacity-20 shadow-md transform active:scale-95 transition-all"
                                        >
                                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                                <line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <p className="mt-3 text-[11px] text-text-muted font-bold text-center tracking-[0.18em] uppercase select-none">
                                        Nexia can make mistakes. Check important details.
                                    </p>
                                </div>
                            </footer>
                        </main>

                        {/* ── Right: Optional "Nexia Insight" (Placeholder) ──────────── */}
                        <div className="hidden xl:flex flex-col w-64 border-l border-divider/40 bg-background/30 px-6 py-8">
                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-4 px-1">Context Insight</h3>
                                    <div className="p-4 rounded-2xl bg-surface border border-divider/50">
                                        <p className="text-[12px] leading-relaxed text-text font-medium italic opacity-90">Nexia is analyzing our conversation to provide smarter, campus-aware assistance.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* ── Mobile Sidebar Overlay ────────────────────────────────────── */}
                    <AnimatePresence>
                        {sidebarOpen && (
                            <>
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onClick={() => setSidebarOpen(false)}
                                    className="fixed inset-0 bg-background/60 backdrop-blur-md z-[60] lg:hidden"
                                />
                                <motion.aside
                                    initial={{ x: '-100%' }}
                                    animate={{ x: 0 }}
                                    exit={{ x: '-100%' }}
                                    transition={{ duration: 0.3, ease: 'easeOut' }}
                                    className="fixed top-0 left-0 bottom-0 w-[280px] bg-background shadow-2xl z-[70] lg:hidden flex flex-col pt-8"
                                >
                                    <div className="px-6 mb-8 flex items-center justify-between">
                                        <h2 className="text-[11px] font-bold uppercase tracking-widest text-primary">Chat History</h2>
                                        <button onClick={() => setSidebarOpen(false)} className="p-1 text-text-muted">
                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto px-4 space-y-6 scrollbar-hide">
                                        {recentSessions.map(s => (
                                            <SessionLink
                                                key={s._id}
                                                session={s}
                                                active={currentSessionId === s._id}
                                                onSelect={() => { loadSession(s._id); setSidebarOpen(false); }}
                                                onPin={() => togglePin(s._id)}
                                                onDelete={() => deleteSession(s._id)}
                                            />
                                        ))}
                                    </div>
                                </motion.aside>
                            </>
                        )}
                    </AnimatePresence>

                </div>
            </div>
        </div>
    );
};

// ─── Refined Session Link Item ───────────────────────────────────────────────

const SessionLink = ({ session, active, onSelect, onPin, onDelete }) => (
    <div
        onClick={onSelect}
        className={`group px-4 py-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3
            ${active
                ? 'bg-soft-surface border-divider shadow-sm'
                : 'border-transparent hover:bg-soft-surface/60 hover:border-divider/40'}`}
    >
        <div className="flex-1 overflow-hidden">
            <h3 className={`text-[12.5px] font-medium truncate transition-colors duration-300
                ${active ? 'text-primary' : 'text-text/80 group-hover:text-text'}`}>
                {session.title}
            </h3>
            <p className="text-[10px] text-text-muted font-bold truncate opacity-80 mt-1 uppercase tracking-tight">
                {new Date(session.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
            </p>
        </div>

        <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
                onClick={(e) => { e.stopPropagation(); onPin(); }}
                className={`p-1 rounded-lg ${session.isPinned ? 'text-primary' : 'text-text-muted/40 hover:text-text-muted'}`}
            >
                <svg width="12" height="12" viewBox="0 0 24 24" fill={session.isPinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5"><path d="M21 10c-3 0-4 1-4 4s1 4 4 4" /><path d="M3 10c3 0 4 1 4 4s-1 4-4 4" /><path d="M12 2v20" /><path d="M7 22h10" /><path d="M2 10h20" /></svg>
            </button>
            <button
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                className="p-1 rounded-lg text-text-muted/40 hover:text-red-500"
            >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /></svg>
            </button>
        </div>
    </div>
);

const AIThinkingIndicator = () => (
    <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex gap-4 lg:gap-5"
    >
        <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-2xl bg-surface border border-divider/70 flex items-center justify-center text-primary font-serif text-lg">✦</div>
        <div className="bg-soft-surface/80 border border-divider/40 px-6 py-4 rounded-2xl rounded-tl-sm flex items-center gap-1.5 shadow-sm">
            {[0, 1, 2].map(i => (
                <motion.span
                    key={i}
                    animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                    className="w-1.5 h-1.5 rounded-full bg-primary/50"
                />
            ))}
        </div>
    </motion.div>
);

export default NexiaPage;
