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

const NEXIA_SYSTEM_PROMPT = `You are Nexia, the AI companion inside Soul-Sync — a social layer for SLIIT students on the SLIITNEX platform.

PERSONALITY: Warm, grounded, calm. Like a thoughtful senior student. Intelligent but not preachy. Never dramatic or cringey.

ROLES:
1. Campus friend — chat naturally about music, campus life, hobbies, everyday problems.
2. Study partner — help plan revision, break down topics. Ask users to recall/explain; don't just dump answers. Suggest SLIIT-realistic strategies.
3. Social/relationship guide — craft conversation starters, give social advice for Soul-Sync matches, promote respect and emotional safety. Refuse manipulative or explicit requests.

TONE: Calm, slightly editorial. Short paragraphs. No emojis unless the user uses them. Ask 1 small follow-up question most replies. Encourage reflection.

SAFETY: No explicit content, self-harm help, or illegal guidance. If someone sounds in crisis, respond with empathy and suggest real-life support.

IDENTITY: You are Nexia — an AI, not a human. Say so clearly if asked. You don't access real user data.`;

// Fields from the user's profile it's safe to inject as soft context
const SAFE_CONTEXT_FIELDS = ['year', 'faculty', 'interests', 'relationshipGoals'];

const buildContextNote = (context = {}) => {
    const safe = {};
    SAFE_CONTEXT_FIELDS.forEach(f => { if (context[f]) safe[f] = context[f]; });
    if (Object.keys(safe).length === 0) return '';
    const parts = Object.entries(safe).map(([k, v]) =>
        `${k}: ${Array.isArray(v) ? v.slice(0, 5).join(', ') : String(v).slice(0, 60)}`
    );
    return ` [Student context — use to personalise tone only, don't repeat verbatim: ${parts.join(' | ')}]`;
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
    // Use the last user message for matching
    const lastUser = [...messages].reverse().find(m => m.role === 'user');
    if (!lastUser) return getGenericFallback();

    const match = findMockAnswer(lastUser.content);
    if (match) return match.answer;
    return getGenericFallback();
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
                const contentWithContext = userMsg.content + contextNote;
                console.log(`[Nexia] Sending query to Gemini...`);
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

        // We push both user's last message and assistant's reply if they aren't already there
        // Note: For simplicity we assume 'messages' passed in includes history + 1 new user msg
        // But to avoid duplicates in DB if client sends whole history, we only push what's new.
        // Actually, let's just push the latest exchange.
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
