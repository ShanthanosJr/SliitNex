/**
 * NexiaSocialCoach
 * A collapsible Social Coach panel that lives in NexiaPage.
 * Exposes three explicit-trigger skills:
 *   1. Conversation Opener — pick a match → get 3 natural openers (cached per match)
 *   2. Write My Bio       — one click → 2 bio suggestions based on profile
 *   3. Help Me Reply      — enter a last message → get 3 short reply options
 *
 * Token-efficient: only calls the API on explicit user action.
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Sub-panel: Suggestion chips ─────────────────────────────────────────────
const SuggestionList = ({ suggestions, isFallback, onUse, onDismiss, skill }) => (
    <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 4 }}
        className="mt-3 space-y-2"
    >
        {isFallback && (
            <p className="text-[10px] text-text-muted/60 italic px-1">
                Sample suggestions (Gemini unavailable — add your API key to see personalised ones)
            </p>
        )}
        {suggestions.map((s, i) => (
            <div
                key={i}
                className="group flex items-start gap-2 p-3 rounded-xl bg-soft-surface border border-divider/50 hover:border-primary/30 transition-all cursor-pointer"
                onClick={() => onUse(s)}
            >
                <span className="shrink-0 w-5 h-5 rounded-full bg-primary/10 text-primary text-[10px] font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                </span>
                <p className="text-[13px] text-text leading-snug group-hover:text-primary transition-colors flex-1">
                    {skill === 'bio' ? s.replace(/^Bio \d+:\s*/i, '') : s}
                </p>
                <span className="shrink-0 text-[10px] font-bold text-text-muted/40 group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100 mt-0.5">
                    Use →
                </span>
            </div>
        ))}
        <button
            onClick={onDismiss}
            className="w-full text-[10px] text-text-muted/50 hover:text-text-muted transition-colors font-bold uppercase tracking-wider py-1"
        >
            Dismiss
        </button>
    </motion.div>
);

// ─── Loading shimmer ─────────────────────────────────────────────────────────
const SkillLoading = () => (
    <div className="mt-3 space-y-2">
        {[1, 2, 3].map(i => (
            <motion.div
                key={i}
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.15 }}
                className="h-12 rounded-xl bg-soft-surface border border-divider/40"
            />
        ))}
    </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const NexiaSocialCoach = ({
    callSkill,
    skillLoading,
    soulSyncContext,
    onSendMessage,          // fn(text) — pre-fill or send a message in Nexia chat
    onUseBio,               // fn(bio)  — called when user picks a bio (for ProfileEditPage)
}) => {
    const [expanded, setExpanded] = useState(true);
    const [activeSkill, setActiveSkill] = useState(null); // 'opener' | 'reply' | 'bio'
    const [suggestions, setSuggestions] = useState([]);
    const [isFallback, setIsFallback] = useState(false);

    // Opener state
    const [selectedMatchId, setSelectedMatchId] = useState('');
    const matches = soulSyncContext?.soulSyncStats?.unmessagedMatches || [];
    const allMatches = [
        ...(soulSyncContext?.soulSyncStats?.recentConversations || []).map(c => ({
            id: c.conversationId,
            name: c.name,
            interests: [],
            music: []
        })),
        ...matches.map(m => ({ id: m.userId, name: m.name, interests: [], music: [] }))
    ].filter((v, i, a) => a.findIndex(x => x.name === v.name) === i);

    // Reply state
    const [lastMsg, setLastMsg] = useState('');

    const runSkill = async (skill, payload, cacheKey) => {
        setActiveSkill(skill);
        setSuggestions([]);
        const result = await callSkill(skill, payload, cacheKey);
        if (result?.suggestions?.length) {
            setSuggestions(result.suggestions);
            setIsFallback(result.isFallback || false);
        }
    };

    const dismiss = () => {
        setSuggestions([]);
        setActiveSkill(null);
    };

    const handleUse = (text) => {
        const clean = text.replace(/^Bio \d+:\s*/i, '');
        if (activeSkill === 'bio' && onUseBio) {
            onUseBio(clean);
        } else if (onSendMessage) {
            onSendMessage(clean);
        }
        dismiss();
    };

    return (
        <div className="mt-6 border-t border-divider/40">
            {/* Toggle Header */}
            <button
                onClick={() => setExpanded(p => !p)}
                className="w-full py-3 px-2 flex items-center justify-between hover:bg-soft-surface/30 transition-colors"
            >
                <div className="flex items-center gap-2">
                    <span className="text-primary text-sm">✦</span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                        Social Coach
                    </span>
                </div>
                <motion.span
                    animate={{ rotate: expanded ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="text-text-muted/40 text-[10px]"
                >
                    ▾
                </motion.span>
            </button>

            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                    >
                        <div className="px-2 pb-5 pt-1 space-y-4">

                            {/* ── Skill 1: Conversation Opener ────────────────── */}
                            <div className="space-y-2">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                    Conversation Opener
                                </p>
                                <div className="flex flex-col gap-2">
                                    <select
                                        value={selectedMatchId}
                                        onChange={e => setSelectedMatchId(e.target.value)}
                                        className="w-full bg-soft-surface border border-divider/60 rounded-xl px-3 py-2.5 text-[12px] text-text focus:outline-none focus:border-primary/50 transition-colors"
                                    >
                                        <option value="">Pick a match…</option>
                                        {allMatches.map((m, i) => (
                                            <option key={i} value={m.id || m.name}>
                                                {m.name}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        disabled={!selectedMatchId || skillLoading}
                                        onClick={() => {
                                            const match = allMatches.find(m => (m.id || m.name) === selectedMatchId);
                                            if (!match) return;
                                            runSkill('opener', {
                                                matchName: match.name,
                                                matchInterests: match.interests,
                                                matchMusic: match.music,
                                            }, `opener:${selectedMatchId}`);
                                        }}
                                        className="w-full py-2.5 rounded-xl bg-primary text-background text-[11px] font-bold uppercase tracking-widest disabled:opacity-30 hover:opacity-90 transition-all"
                                    >
                                        Suggest Openers
                                    </button>
                                </div>

                                {activeSkill === 'opener' && skillLoading && <SkillLoading />}
                                <AnimatePresence>
                                    {activeSkill === 'opener' && suggestions.length > 0 && (
                                        <SuggestionList
                                            suggestions={suggestions}
                                            isFallback={isFallback}
                                            onUse={handleUse}
                                            onDismiss={dismiss}
                                            skill="opener"
                                        />
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="h-px bg-divider/40" />

                            {/* ── Skill 2: Help Me Reply ───────────────────────── */}
                            <div className="space-y-2">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                    Help Me Reply
                                </p>
                                <div className="flex flex-col gap-2">
                                    <input
                                        type="text"
                                        value={lastMsg}
                                        onChange={e => setLastMsg(e.target.value)}
                                        placeholder="Paste their last message…"
                                        className="w-full bg-soft-surface border border-divider/60 rounded-xl px-3 py-2.5 text-[12px] text-text placeholder-text-muted/60 focus:outline-none focus:border-primary/50 transition-colors"
                                    />
                                    <button
                                        disabled={!lastMsg.trim() || skillLoading}
                                        onClick={() => runSkill('reply', {
                                            messages: [{ content: lastMsg, isMe: false }],
                                            theirName: 'them',
                                        }, null)}
                                        className="w-full py-2.5 rounded-xl bg-primary text-background text-[11px] font-bold uppercase tracking-widest disabled:opacity-30 hover:opacity-90 transition-all"
                                    >
                                        Suggest Replies
                                    </button>
                                </div>

                                {activeSkill === 'reply' && skillLoading && <SkillLoading />}
                                <AnimatePresence>
                                    {activeSkill === 'reply' && suggestions.length > 0 && (
                                        <SuggestionList
                                            suggestions={suggestions}
                                            isFallback={isFallback}
                                            onUse={handleUse}
                                            onDismiss={dismiss}
                                            skill="reply"
                                        />
                                    )}
                                </AnimatePresence>
                            </div>

                            <div className="h-px bg-divider/40" />

                            {/* ── Skill 3: Write My Bio ────────────────────────── */}
                            <div className="space-y-2">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                    Write My Bio
                                </p>
                                <button
                                    disabled={skillLoading}
                                    onClick={() => runSkill('bio', {}, 'bio')}
                                    className="w-full py-2.5 px-4 rounded-xl border border-divider/60 bg-soft-surface text-[12px] text-text font-medium hover:border-primary/40 hover:text-primary transition-all disabled:opacity-40 text-left"
                                >
                                    {skillLoading && activeSkill === 'bio'
                                        ? 'Drafting your bio…'
                                        : '✨  Draft 2 bios using my profile'}
                                </button>

                                {activeSkill === 'bio' && skillLoading && <SkillLoading />}
                                <AnimatePresence>
                                    {activeSkill === 'bio' && suggestions.length > 0 && (
                                        <SuggestionList
                                            suggestions={suggestions}
                                            isFallback={isFallback}
                                            onUse={handleUse}
                                            onDismiss={dismiss}
                                            skill="bio"
                                        />
                                    )}
                                </AnimatePresence>
                            </div>

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NexiaSocialCoach;
