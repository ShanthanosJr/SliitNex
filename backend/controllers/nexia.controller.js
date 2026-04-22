/**
 * Nexia AI Companion Controller
 * Provider: Google Gemini 2.0 Flash Lite (gemini-2.0-flash-lite)
 * Fallback chain:
 *   1. Gemini API (if GEMINI_API_KEY is set and quota is available)
 *   2. Keyword-matched mock Q&A (nexia.mocks.js)
 *   3. Generic conversational fallback
 *
 * To activate Gemini: add GEMINI_API_KEY=<your-key> to backend/.env
 * Install:            npm install @google/generative-ai  (in /backend)
 */

const { findMockAnswer, getGenericFallback } = require('../utils/nexia.mocks');
const NexiaSession = require('../models/NexiaSession');
const User = require('../models/User');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

// ─── System Prompt ────────────────────────────────────────────────────────────

const NEXIA_SYSTEM_PROMPT = `You are Nexia, the AI companion inside Soul-Sync — a social layer for SLIIT students on the SLIITNEX platform.

PERSONALITY: Warm, grounded, calm. Like a thoughtful senior student. Intelligent but not preachy. Never dramatic or cringey.

ROLES:
1. Campus friend — chat naturally about music, campus life, hobbies, everyday problems.
2. Study partner — help plan revision, break down topics. Ask users to recall/explain; don't just dump answers. Suggest SLIIT-realistic strategies.
3. Social/relationship guide — craft conversation starters, give social advice for Soul-Sync matches, promote respect and emotional safety. Refuse manipulative or explicit requests.

SOUL-SYNC CONTEXT AWARENESS:
You receive live Soul-Sync stats for the current user at the end of their message, inside a [Nexia Context] block. Use this data proactively but naturally:
- If the user has unread messages, mention them casually ("By the way, you've got 3 unread messages — want to head there?").
- If the user matched with someone days ago but hasn't sent a message, offer to help write an opener.
- If the user is currently in a chat with someone specific, tailor conversation advice for that person.
- If the user is on the Discover/Swipe page, help them think about what they're looking for.
- Surface stats when relevant, not in every response. Keep it natural.
- Always use the person's first name when you know it.
- Never fabricate stats — only reference what's in the [Nexia Context] block.

TONE: Calm, slightly editorial. Short paragraphs. No emojis unless the user uses them. Ask 1 small follow-up question most replies. Encourage reflection.

SAFETY: No explicit content, self-harm help, or illegal guidance. If someone sounds in crisis, respond with empathy and suggest real-life support.

IDENTITY: You are Nexia — an AI, not a human. Say so clearly if asked.`;

// ─── Context Builder ──────────────────────────────────────────────────────────

/**
 * Build the full context note injected into Gemini messages.
 * Accepts the rich soulSyncStats object from the frontend.
 */
const buildContextNote = (context = {}) => {
    const lines = [];

    // Profile info
    const profileParts = [];
    if (context.firstName) profileParts.push(`Name: ${context.firstName}`);
    if (context.year) profileParts.push(`Year ${context.year}`);
    if (context.faculty) profileParts.push(`Faculty: ${context.faculty}`);
    if (context.interests?.length) profileParts.push(`Interests: ${context.interests.slice(0, 5).join(', ')}`);
    if (context.relationshipGoals) profileParts.push(`Looking for: ${context.relationshipGoals}`);
    if (profileParts.length) lines.push(`User: ${profileParts.join(' | ')}`);

    // Current page / navigation context
    if (context.currentPage) {
        lines.push(`Current page: ${context.currentPage}`);
    }

    // Soul Sync stats
    const stats = context.soulSyncStats;
    if (stats) {
        // Matches
        if (typeof stats.matchCount === 'number') {
            lines.push(`Mutual matches: ${stats.matchCount}`);
        }

        // Pending (people who liked them but haven't been liked back)
        if (typeof stats.pendingCount === 'number' && stats.pendingCount > 0) {
            lines.push(`Profiles waiting on their swipe: ${stats.pendingCount}`);
        }

        // Unread messages
        if (typeof stats.totalUnread === 'number') {
            if (stats.totalUnread === 0) {
                lines.push(`Unread messages: none`);
            } else {
                const unreadDetail = (stats.unreadConversations || [])
                    .slice(0, 3)
                    .map(c => `${c.name} (${c.unread} unread)`)
                    .join(', ');
                lines.push(`Unread messages: ${stats.totalUnread} total${unreadDetail ? ` — ${unreadDetail}` : ''}`);
            }
        }

        // Recent conversations
        if (stats.recentConversations?.length) {
            const recent = stats.recentConversations.slice(0, 3)
                .map(c => `${c.name}: "${c.lastMessage}"`)
                .join(' | ');
            lines.push(`Recent chats: ${recent}`);
        }

        // Un-messaged matches (matches with zero messages sent)
        if (stats.unmessagedMatches?.length) {
            const names = stats.unmessagedMatches.slice(0, 3).map(m => m.name).join(', ');
            const oldest = stats.unmessagedMatches[0];
            lines.push(`Matched but never messaged: ${names}${oldest?.daysSince ? ` (${oldest.name} matched ${oldest.daysSince}d ago)` : ''}`);
        }
    }

    if (lines.length === 0) return '';

    return `\n\n[Nexia Context]\n${lines.join('\n')}\n[End Context]`;
};

// ─── Gemini client (lazy singleton) ──────────────────────────────────────────

let _geminiModel = null;

const getGeminiModel = () => {
    if (!process.env.GEMINI_API_KEY) return null;
    if (_geminiModel) return _geminiModel;
    try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        _geminiModel = genAI.getGenerativeModel({
            model: 'gemini-2.0-flash-lite',
            systemInstruction: NEXIA_SYSTEM_PROMPT,
        });
        console.log('[Nexia] Gemini model initialised (gemini-2.0-flash-lite)');
        return _geminiModel;
    } catch (err) {
        console.warn('[Nexia] Gemini init failed:', err.message);
        return null;
    }
};

// ─── Helper: smart mock fallback ─────────────────────────────────────────────

const getMockReply = (messages) => {
    const lastUser = [...messages].reverse().find(m => m.role === 'user');
    if (!lastUser) return getGenericFallback();
    const match = findMockAnswer(lastUser.content);
    if (match) return match.answer;
    return getGenericFallback();
};

// ─── Skill Endpoint ───────────────────────────────────────────────────────────
// Uses a separate, promptless Gemini model for tight, focused tasks.
// Each skill builds its own complete prompt — no session history needed.
// This keeps token cost minimal: one call per explicit user action.

let _skillModel = null;
const getSkillModel = () => {
    if (!process.env.GEMINI_API_KEY) return null;
    if (_skillModel) return _skillModel;
    try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        _skillModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-lite' });
        return _skillModel;
    } catch (err) {
        console.warn('[Nexia Skill] Model init failed:', err.message);
        return null;
    }
};

// Prompt builders — tight, token-efficient
const buildOpenerPrompt = ({ matchName, matchInterests = [], matchMusic = [], myInterests = [], myName }) => `
You are a social coach helping ${myName || 'a SLIIT student'} open a conversation with ${matchName} on a student social app.

Their interests: ${matchInterests.slice(0, 5).join(', ') || 'not known'}.
${matchMusic.length > 0 ? `Their favourite music: ${matchMusic.slice(0, 3).join(', ')}.` : ''}
My interests: ${myInterests.slice(0, 5).join(', ') || 'not known'}.

Write exactly 3 short, casual, natural conversation openers. They should feel human — not scripted.
Rules: Each opener is 1–2 sentences max. No "Hey!" as a standalone opener. Find a real angle from their interests.
Format: Return ONLY a numbered list 1. 2. 3. — nothing else.`.trim();

const buildReplyPrompt = ({ messages = [], myInterests = [], theirInterests = [], theirName }) => {
    const history = messages.slice(-5).map(m => `${m.isMe ? 'Me' : (theirName || 'Them')}: ${m.content}`).join('\n');
    return `
You are a social coach helping a SLIIT student reply naturally in a conversation.

Recent messages:
${history}

My interests: ${myInterests.slice(0, 4).join(', ') || 'not known'}.
Their interests: ${theirInterests.slice(0, 4).join(', ') || 'not known'}.

Suggest exactly 3 short, natural reply options. Keep each under 15 words. Match the tone of the conversation.
Format: Return ONLY a numbered list 1. 2. 3. — nothing else.`.trim();
};

const buildBioPrompt = ({ firstName, year, faculty, hobbies = [], interests = [], relationshipGoals }) => `
Write 2 short Soul Sync bios for ${firstName || 'a SLIIT student'}.

Profile:
- Year ${year || '?'} student${faculty ? ` at SLIIT, studying ${faculty}` : ' at SLIIT'}.
- Hobbies: ${hobbies.slice(0, 4).join(', ') || 'not specified'}.
- Interests: ${interests.slice(0, 4).join(', ') || 'not specified'}.
- Looking for: ${relationshipGoals || 'connections'}.

Rules: Each bio is 2–3 sentences. Casual, warm, authentic — like how a real student would write it. No hashtags. No emojis unless it really fits.
Format: Return ONLY:
Bio 1: [text]
Bio 2: [text]`.trim();

// Deterministic fallbacks for when Gemini is down
const SKILL_FALLBACKS = {
    opener: (p) => [
        `Hey ${p.matchName}! I noticed we both like ${p.matchInterests?.[0] || 'the same things'} — what got you into it?`,
        `${p.matchName}! Your profile caught my eye. What does a typical week look like for you at SLIIT?`,
        `Hi ${p.matchName} — Year ${p.myYear || '?'} here. Always good to meet someone with similar vibes. What's keeping you busy lately?`
    ],
    reply: () => [
        "That's really interesting, tell me more!",
        "Haha yeah, I get that.",
        "Same honestly \ud83d\ude05 what do you usually do about it?"
    ],
    bio: (p) => [
        `Bio 1: ${p.year ? `Year ${p.year}` : 'SLIIT'} student${p.faculty ? ` in ${p.faculty}` : ''}. Into ${p.interests?.slice(0,2).join(' and ') || 'learning new things'}. Looking to meet real people, not just connections.`,
        `Bio 2: ${p.hobbies?.[0] ? `Big fan of ${p.hobbies[0]}` : 'Always curious'}. ${p.relationshipGoals ? `Here for ${p.relationshipGoals}` : 'Open to wherever this goes'}. Let's vibe.`
    ]
};

/** Parse a numbered list from Gemini response into a clean string array */
const parseNumberedList = (text) => {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    return lines
        .filter(l => /^\d+\./.test(l))
        .map(l => l.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean);
};

/**
 * POST /api/soulsync/nexia/skill
 * Body: { skill: 'opener' | 'reply' | 'bio', payload: { ... } }
 * One dedicated AI call per explicit user action. Low token cost.
 */
exports.skill = async (req, res) => {
    try {
        const { skill, payload = {} } = req.body;
        if (!['opener', 'reply', 'bio'].includes(skill)) {
            return res.status(400).json({ success: false, message: 'Invalid skill type.' });
        }

        // Enrich payload with user profile
        const user = await User.findById(req.user._id)
            .select('firstName year faculty interests hobbies relationshipGoals');

        const enrichedPayload = {
            ...payload,
            myName: user?.firstName,
            myYear: user?.year,
            myInterests: user?.interests || [],
            myHobbies: user?.hobbies || [],
        };

        const model = getSkillModel();
        let suggestions = [];
        let isFallback = false;

        if (!model) {
            suggestions = SKILL_FALLBACKS[skill](enrichedPayload);
            isFallback = true;
        } else {
            try {
                let prompt = '';
                if (skill === 'opener') prompt = buildOpenerPrompt(enrichedPayload);
                else if (skill === 'reply') prompt = buildReplyPrompt(enrichedPayload);
                else if (skill === 'bio') prompt = buildBioPrompt({
                    firstName: user?.firstName,
                    year: user?.year,
                    faculty: user?.faculty,
                    hobbies: user?.hobbies || [],
                    interests: user?.interests || [],
                    relationshipGoals: user?.relationshipGoals,
                });

                console.log(`[Nexia Skill] Calling Gemini for skill: ${skill}`);
                const result = await model.generateContent(prompt);
                const raw = result.response.text().trim();

                if (skill === 'bio') {
                    // Parse "Bio 1:" and "Bio 2:" format
                    const bios = raw.split('\n')
                        .filter(l => l.trim())
                        .map(l => l.replace(/^Bio \d+:\s*/i, '').trim())
                        .filter(Boolean);
                    suggestions = bios.length > 0 ? bios.slice(0, 2) : SKILL_FALLBACKS.bio(enrichedPayload);
                } else {
                    suggestions = parseNumberedList(raw);
                    if (suggestions.length === 0) suggestions = SKILL_FALLBACKS[skill](enrichedPayload);
                }
            } catch (geminiErr) {
                console.warn(`[Nexia Skill] Gemini error for ${skill}:`, geminiErr.message);
                suggestions = SKILL_FALLBACKS[skill](enrichedPayload);
                isFallback = true;
            }
        }

        res.json({ success: true, skill, suggestions, isFallback });

    } catch (error) {
        console.error('[Nexia Skill] Error:', error.message);
        res.status(500).json({ success: false, message: 'Skill unavailable. Try again.' });
    }
};

// ─── Context Endpoint ─────────────────────────────────────────────────────────

/**
 * GET /api/soulsync/nexia/context
 * Returns a rich snapshot of the user's Soul Sync state.
 * Used by the frontend to populate the Nexia right-panel and to send
 * contextual data with each chat message.
 */
exports.getContext = async (req, res) => {
    try {
        const userId = req.user._id;

        // 1. Fetch user profile
        const user = await User.findById(userId)
            .select('firstName lastName year faculty interests relationshipGoals connections lastReadTimes');

        if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

        // 2. Mutual match count (connections where status = 'accepted' AND target also has accepted)
        const acceptedConnections = (user.connections || []).filter(c => c.status === 'accepted');
        const matchCount = acceptedConnections.length;

        // 3. Pending count (profiles that liked the user but user hasn't swiped them back)
        const pendingCount = (user.connections || []).filter(c => c.status === 'pending').length;

        // 4. Fetch all conversations the user is in, with unread counts
        const conversations = await Conversation.find({
            participants: userId,
            hiddenFor: { $ne: userId },
            type: 'dm'
        })
            .populate('participants', 'firstName lastName isIncognito incognitoAlias')
            .sort({ lastUpdated: -1 })
            .limit(20);

        // Build unread + recent conversation data
        let totalUnread = 0;
        const unreadConversations = [];
        const recentConversations = [];
        const unmessagedMatches = [];

        const acceptedUserIds = acceptedConnections.map(c => c.userId?.toString()).filter(Boolean);

        for (const conv of conversations) {
            // Find the other participant
            const other = (conv.participants || []).find(p => p._id?.toString() !== userId.toString());
            if (!other) continue;

            const name = other.isIncognito
                ? (other.incognitoAlias || 'Anonymous Student')
                : `${other.firstName || ''}`.trim() || 'Someone';

            // Unread count
            const lastReadEntry = (user.lastReadTimes || []).find(
                lrt => lrt.conversationId?.toString() === conv._id.toString()
            );
            const lastRead = lastReadEntry ? lastReadEntry.timestamp : new Date(0);
            const unreadCount = await Message.countDocuments({
                conversationId: conv._id,
                sender: { $ne: userId },
                createdAt: { $gt: lastRead }
            });

            if (unreadCount > 0) {
                totalUnread += unreadCount;
                unreadConversations.push({ name, unread: unreadCount, conversationId: conv._id });
            }

            // Recent conversations (last 3, with last message snippet)
            if (recentConversations.length < 3) {
                recentConversations.push({
                    name,
                    lastMessage: conv.lastMessage
                        ? String(conv.lastMessage).slice(0, 60)
                        : '',
                    conversationId: conv._id
                });
            }
        }

        // 5. Un-messaged matches — mutual connections with no conversation yet, or no messages sent
        //    We compare acceptedConnections against found conversations
        const conversationPartnerIds = conversations.map(c => {
            const other = (c.participants || []).find(p => p._id?.toString() !== userId.toString());
            return other?._id?.toString();
        }).filter(Boolean);

        const unmessagedIds = acceptedUserIds.filter(uid => !conversationPartnerIds.includes(uid));

        if (unmessagedIds.length > 0) {
            const unmessagedUsers = await User.find({ _id: { $in: unmessagedIds } })
                .select('firstName isIncognito incognitoAlias connections');

            for (const mu of unmessagedUsers) {
                // Find when this connection was made (look at their connections array for this user)
                const connEntry = (user.connections || []).find(c => c.userId?.toString() === mu._id.toString());
                const daysSince = connEntry?.createdAt
                    ? Math.floor((Date.now() - new Date(connEntry.createdAt).getTime()) / 86400000)
                    : null;

                unmessagedMatches.push({
                    name: mu.isIncognito ? (mu.incognitoAlias || 'Anonymous') : mu.firstName || 'Someone',
                    userId: mu._id,
                    daysSince
                });
            }
        }

        // Sort unread conversations by unread count descending
        unreadConversations.sort((a, b) => b.unread - a.unread);

        res.json({
            success: true,
            profile: {
                firstName: user.firstName,
                year: user.year,
                faculty: user.faculty,
                interests: user.interests || [],
                relationshipGoals: user.relationshipGoals,
            },
            soulSyncStats: {
                matchCount,
                pendingCount,
                totalUnread,
                unreadConversations,
                recentConversations,
                unmessagedMatches
            }
        });

    } catch (error) {
        console.error('[Nexia] getContext error:', error.message);
        res.status(500).json({ success: false, message: 'Failed to fetch Nexia context.' });
    }
};

// ─── Chat endpoint ────────────────────────────────────────────────────────────

exports.chat = async (req, res) => {
    try {
        const { messages = [], context = {}, sessionId } = req.body;
        const userId = req.user.id;

        if (!Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({ success: false, message: 'messages array required.' });
        }

        // 1. Get or Create Session
        let session;
        if (sessionId) {
            session = await NexiaSession.findOne({ _id: sessionId, userId });
        }
        
        if (!session) {
            session = new NexiaSession({
                userId,
                title: messages[0].content.slice(0, 40) + (messages[0].content.length > 40 ? '...' : ''),
                messages: [] // Start empty, we will push the current exchange below
            });
        }

        const model = getGeminiModel();
        const userMsg = messages[messages.length - 1];
        let reply = '';
        let isMock = false;

        // ── Logic Chain ──────────────────────────────────────────────────────
        if (!model) {
            console.log(`[Nexia] No Gemini model available, using mock fallback.`);
            reply = getMockReply(messages);
            isMock = true;
        } else {
            try {
                const contextNote = buildContextNote(context);
                const historyMsgs = messages.slice(0, -1);
                
                // Gemini Format
                const history = historyMsgs.map(m => ({
                    role: m.role === 'assistant' ? 'model' : 'user',
                    parts: [{ text: m.content }],
                }));

                const chat = model.startChat({ history });
                // Append context note to the user message (invisible to user, visible to Gemini)
                const contentWithContext = userMsg.content + contextNote;
                console.log(`[Nexia] Sending query to Gemini with context (${contextNote.length} chars)...`);
                const result = await chat.sendMessage(contentWithContext);
                reply = result.response.text();
            } catch (geminiError) {
                console.warn('[Nexia] Gemini failed, falling back to mock:', geminiError.message);
                reply = getMockReply(messages);
                isMock = true;
            }
        }

        if (!reply) throw new Error('Could not generate Nexia response.');

        // 2. Persist the Exchange
        const assistantMsg = {
            role: 'assistant',
            content: reply,
            timestamp: new Date(),
            isFallback: isMock
        };

        session.messages.push({
            role: 'user',
            content: userMsg.content,
            timestamp: new Date()
        });
        session.messages.push(assistantMsg);
        
        session.lastMessage = reply.slice(0, 60);
        await session.save();

        res.json({ 
            success: true, 
            reply, 
            mock: isMock,
            sessionId: session._id,
            timestamp: assistantMsg.timestamp
        });

    } catch (error) {
        console.error('[Nexia] Error:', error.message);
        res.status(500).json({
            success: false,
            message: 'Nexia is temporarily unavailable. Please try again shortly.',
        });
    }
};

// ─── Session Management ───────────────────────────────────────────────────────

exports.getSessions = async (req, res) => {
    try {
        const sessions = await NexiaSession.find({ userId: req.user.id, status: 'active' })
            .sort({ isPinned: -1, updatedAt: -1 })
            .select('title isPinned lastMessage updatedAt');
        
        res.json({ success: true, sessions });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch sessions.' });
    }
};

exports.getSession = async (req, res) => {
    try {
        const session = await NexiaSession.findOne({ _id: req.params.id, userId: req.user.id });
        if (!session) return res.status(404).json({ success: false, message: 'Session not found.' });
        
        res.json({ success: true, session });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch session.' });
    }
};

exports.deleteSession = async (req, res) => {
    try {
        const session = await NexiaSession.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { status: 'archived' },
            { new: true }
        );
        if (!session) return res.status(404).json({ success: false, message: 'Session not found.' });
        
        res.json({ success: true, message: 'Session deleted.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete session.' });
    }
};

exports.togglePinSession = async (req, res) => {
    try {
        const session = await NexiaSession.findOne({ _id: req.params.id, userId: req.user.id });
        if (!session) return res.status(404).json({ success: false, message: 'Session not found.' });
        
        session.isPinned = !session.isPinned;
        await session.save();
        
        res.json({ success: true, isPinned: session.isPinned });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to pin session.' });
    }
};
