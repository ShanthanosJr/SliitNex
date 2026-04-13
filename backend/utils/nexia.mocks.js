/**
 * Nexia Mock Q&A Database
 * Used as a fallback when the Gemini API is unavailable or rate-limited.
 *
 * Each entry: { keywords: string[], answer: string }
 * The matcher scores each entry by counting how many keywords appear
 * in the user's message and returns the highest-scoring match.
 *
 * To add more categories: just append more objects to MOCK_QA.
 */

// ─── 1. Study Partner — 25 entries ───────────────────────────────────────────

const STUDY_MOCKS = [
    {
        keywords: ['exam', 'next week', "haven't started", 'start', 'begin', 'behind', 'exams soon'],
        answer: "Start with a 30-minute 'damage scan': list each subject, exam date, and what's actually on the paper. Then pick the highest-impact topics (most marks, least familiar) and block 2–3 focused sessions per day around those. You don't need a perfect plan — just a realistic one you can start in the next 10 minutes.",
    },
    {
        keywords: ['procrastinat', 'distract', 'cant start', "can't start", 'putting off', 'lazy', 'avoid studying'],
        answer: "Instead of trying to 'stop procrastinating', lower the entry barrier: choose one tiny task (e.g., 5 MCQs, one past paper question, or 10 minutes of notes review) and start a 10-minute timer. Once you're in motion, extend if it feels okay — if not, at least you did a focused micro-session.",
    },
    {
        keywords: ['daily routine', 'schedule', 'routine', 'time table', 'timetable', 'sliit it student', 'organize day'],
        answer: "Aim for 3 anchors: a morning planning block (10–15 minutes), two deep-work blocks (60–90 minutes each for coding/studying), and a short evening review. Wrap the rest around labs, lectures, and travel — but protect those deep-work windows like meetings with yourself.",
    },
    {
        keywords: ['theory notes', 'revise notes', 'long notes', 'revision notes', 'note taking', 'notes review'],
        answer: "Don't re-read everything. Convert notes into questions: turn each heading into a 'why/how/compare' question, then hide the answer and try to recall it. If you can't, that's a target for active practice. Flashcards or a simple Q&A doc are much better than scrolling through paragraphs.",
    },
    {
        keywords: ['code syntax', 'syntax', 'memorise code', 'remember programming', 'coding memory', 'syntax error'],
        answer: "Stop trying to memorise syntax in isolation. Pick tiny tasks — build a function, small API route, or React component — and write code from scratch, then debug. The combination of typing, seeing errors, and fixing them will burn syntax into muscle memory much more than reading snippets.",
    },
    {
        keywords: ['sleepy', 'tired reading', 'pdf boring', 'fall asleep', 'sleepy studying', 'drowsy'],
        answer: "Switch from 'reading' to 'interacting': read one small section, then close the PDF and write 3 bullet points from memory. Or explain that chunk out loud as if teaching a junior. The moment you have to produce something, your brain wakes up.",
    },
    {
        keywords: ['balance assignment', 'assignment and exam', 'deadline', 'assignment vs exam', 'balance study'],
        answer: "Separate your calendar into two tracks: 'deliverables' (assignments, labs, group work) and 'capacity building' (exam prep, core concepts). Start each week listing hard deadlines, then reserve at least one daily block that is not for deadlines but for long-term understanding.",
    },
    {
        keywords: ['past paper', 'past questions', 'past exam', 'previous paper', 'old questions', 'model paper'],
        answer: "Set a 30–40 minute timer and do just one section under semi-exam conditions. Afterwards, mark your work, note patterns of mistakes (careless, concept gaps, misreading), and design your next study block around those patterns.",
    },
    {
        keywords: ['behind every subject', 'behind in all', 'falling behind', 'too much to catch up', 'overwhelmed by subjects'],
        answer: "Pick 1–2 'core' subjects where improvement will matter most (credits, GPA, or future plans). Give them priority on your best energy hours and treat the others as 'minimum viable pass' with shorter, more targeted sessions.",
    },
    {
        keywords: ['how long study', 'study hours', 'one sitting', 'study session length', 'how many hours'],
        answer: "Most students do well with 50–80 minute focus blocks, then 10–15 minutes off. If you're exhausted, start with 25 minutes on, 5 minutes off (Pomodoro), and adjust based on how your concentration feels — not on guilt.",
    },
    {
        keywords: ['forget', 'memory', 'remember after', 'retain', 'information fades', 'forget after studying'],
        answer: "Build a light spaced-review habit: after learning a topic, revisit it the next day, 3–4 days later, and roughly a week later. Each time, test yourself with 3–5 questions instead of re-reading. Small, repeated retrieval beats one long cram.",
    },
    {
        keywords: ['algorithm', 'data structure', 'sorting', 'searching', 'big o', 'complexity', 'learn algorithms'],
        answer: "For each algorithm, know three things: when to use it, how it works in plain language, and one example you've traced by hand. Then implement it from memory and step through with sample input. Avoid collecting formulae — collect mental movies of how data moves.",
    },
    {
        keywords: ['noisy home', 'home noisy', 'cant concentrate home', 'loud environment', 'distraction home', 'study environment'],
        answer: "Plan 'offline-friendly' tasks for noisy times (review notes, flashcards, planning) and reserve heavy tasks (deep coding, proofs) for quieter windows like early morning or campus. Environment design is more important than willpower.",
    },
    {
        keywords: ['slide before lecture', 'read slides', 'before class', 'pre-read', 'lecture prep'],
        answer: "Skim slides briefly before class to get the big headings and key terms, then use the lecture to fill in meaning and context. After class, do one short active task (summarise or solve a related problem) to lock things in.",
    },
    {
        keywords: ['group study', 'study group', 'study with friends', 'group session', 'study together'],
        answer: "Give each session a theme and a simple output. Example: 'Today we'll each explain one topic to the group' or 'We'll solve 5 past paper questions and compare approaches.' Avoid meetings that are just chatting with notes open.",
    },
    {
        keywords: ['anxious task list', 'overwhelmed tasks', 'too many tasks', 'task overload', 'anxious to-do', 'overwhelmed'],
        answer: "Shrink it. Each morning, pick a 'must do 1-3' list — only the essentials that, if completed, would make the day a win. Park everything else in a backlog so your brain doesn't feel like it has to juggle 20 things at once.",
    },
    {
        keywords: ['ask lecturer', 'question professor', 'afraid to ask', 'question in class', 'shy to ask', 'ask teacher'],
        answer: "Prepare a very specific question: 'In slide X, I didn't understand how we got from this line to that line' is far easier than 'I don't get this topic'. You're not asking them to judge you — you're asking them to debug a small gap.",
    },
    {
        keywords: ['ai for studying', 'use ai', 'chatgpt study', 'is it okay ai', 'ai tools study'],
        answer: "Yes — if you treat it like a tutor or reviewer, not a solution factory. Ask for explanations, alternative approaches, or feedback on your reasoning. Avoid copying full answers into graded work — use AI to sharpen your own thinking.",
    },
    {
        keywords: ['oral exam', 'viva', 'presentation exam', 'oral test', 'spoken exam', 'viva tips'],
        answer: "Practice speaking answers out loud, not just in your head. Pick typical questions and answer them in 60–90 seconds, focusing on structure: definition, key idea, simple example. Record yourself once or twice to catch unclear parts.",
    },
    {
        keywords: ['multiple project', 'manage projects', 'several projects', 'many deadlines', 'project management'],
        answer: "Give each project a mini 'dashboard': one page with goals, deadlines, next 3 actions, and blockers. Review these every 2–3 days so nothing surprises you, and each work session starts with a clear next step.",
    },
    {
        keywords: ["don't feel improving", 'not improving code', 'stagnant coding', 'not getting better', 'coding progress'],
        answer: "Add intentional practice: after finishing a feature, ask yourself what you learned, what you'd do differently next time, and one pattern you want to reuse (or avoid). Improvement comes from reflection, not just repetition.",
    },
    {
        keywords: ['technical interview', 'job interview', 'internship interview', 'coding interview', 'interview prep'],
        answer: "Treat it as a slow, low-pressure background project: 2–3 coding problems per week, one small project you can talk about, and a simple log of things you've learned. You don't need to grind — you need consistent exposure.",
    },
    {
        keywords: ['math', 'maths', 'mathematics', 'calculus', 'statistics', 'math-heavy', 'formula', 'equations'],
        answer: "Make a 'problem bank': collect representative problems for each type, with one fully worked solution you understand. Before exams, cycle through these by trying to solve them fresh, then comparing to your solution version.",
    },
    {
        keywords: ['stay motivated', 'motivation', 'keep going', 'lose motivation', 'unmotivated', 'motivation semester'],
        answer: "Don't rely on motivation — rely on systems: fixed weekly slots for study, regular check-ins with friends, mini-deadlines before the real ones, and small rewards for showing up, even when you don't feel like it.",
    },
    {
        keywords: ['failed exam', 'fail exam', 'failed a test', 'bad result', 'poor exam', 'restart after failing', 'failed subject', 'failed my exam', 'i failed', 'exam failure', 'failed the exam', 'failed last'],
        answer: "First, do a post-mortem: what specifically went wrong — knowledge gaps, time management, exam technique, or life events? Then design your next attempt around those findings, not self-blame. Failing one exam is a data point, not a verdict on your potential.",
    },
];

// ─── 2. Social & Communication — 25 entries ──────────────────────────────────
const SOCIAL_MOCKS = [
    {
        keywords: ['start a chat', 'chat with match', 'first message match', 'soul-sync match', 'soulsync match', 'new match', 'message my match'],
        answer: "Use something specific from their profile, plus a light question. For example: 'Hey, I saw you're into EDM and late-night coding — what's your go-to track when you're debugging?' It feels personal without being intense.",
    },
    {
        keywords: ['shy', 'introvert', 'keep conversation going', 'conversation going', 'hard to talk', 'run out of things to say', 'struggle talking'],
        answer: "Switch from 'performer' to 'curious detective': ask about their experiences, then follow the threads. Use questions like 'How did you get into that?' or 'What surprised you about it?' and share short bits about yourself in return.",
    },
    {
        keywords: ['first message', 'good first message', 'besides hi', 'what to say first', 'opener', 'opening message', 'first text'],
        answer: "Try a warm opener + hook: 'Hey, I'm glad we matched — your profile gave off chill but focused vibes. What are you currently obsessed with (show, game, hobby, or anything)?' It's friendly and gives them options.",
    },
    {
        keywords: ['ask study together', 'study together', 'study session invite', 'invite to study', 'study partner invite', 'study with someone'],
        answer: "Keep it low-pressure and specific: 'Hey, I'm revising DS this weekend. Would you be up for a 1-hour online study session where we each explain one topic? No stress if you're busy.' Specific time + clear format + easy opt-out.",
    },
    {
        keywords: ['scared boring', 'seem boring', 'too boring', 'fear of being boring', 'not interesting enough', 'boring to talk to', 'being boring'],
        answer: "You don't have to be a performer — you have to be present. Listening carefully, asking follow-up questions, and sharing honest reactions already makes you more interesting than someone forcing jokes or flexing all the time.",
    },
    {
        keywords: ['politely end chat', 'end conversation', 'leave chat', 'stop chatting politely', 'how to end conversation', 'exit chat', 'end a chat', 'not enjoying chat', 'end chat politely', 'log off', 'leave the chat'],
        answer: "Short and kind works: 'Hey, I'm going to log off and focus on a few things. It was nice chatting, take care!' You don't need a long explanation for every interaction.",
    },
    {
        keywords: ['move from chat to meeting', 'meet in person', 'from chat to meetup', 'ask to meet', 'suggest meetup', 'meet up', 'in person'],
        answer: "Reference something you've already talked about: 'You mentioned you like working from campus. Want to grab a quick coffee at the cafeteria after lab on Wednesday and compare how we're surviving this semester?' Keep it casual and easy to say no.",
    },
    {
        keywords: ['dry reply', 'dry replies', 'one word reply', 'k reply', 'ok reply', 'short replies', 'not engaging', 'monosyllabic'],
        answer: "Take it as information, not a personal failure. You can try once more with a more open question ('Got it. What's your week looking like — hectic or chill?'). If it stays dry, it's okay to let that conversation fade.",
    },
    {
        keywords: ['double text', 'double texting', 'text twice', 'send another message', 'follow up text', 'is it ok to text again'],
        answer: "Occasionally, yes — especially if you're adding something meaningful, not just '??'. For example: follow up with a new topic, meme, or idea. But if multiple double texts are going unanswered, that's a sign to give it space.",
    },
    {
        keywords: ['sound confident message', 'confident in messages', 'more confident texting', 'confidence chat', 'confidence online', 'confident online'],
        answer: "Cut down on over-apologising and weak qualifiers. Instead of 'Sorry this is a silly question but…', try 'I was wondering about something…'. You can be polite without constantly putting yourself down.",
    },
    {
        keywords: ["don't know what to talk", 'nothing to talk about', 'ran out of topics', 'what to say', 'conversation topics', 'no topics left'],
        answer: "Use the 'today' trick: ask about something from their day, and share one thing from yours. Example: 'What was the best/worst part of your day so far?' Then respond to their answer with genuine curiosity.",
    },
    {
        keywords: ['show interest without desperate', 'seem desperate', 'too eager', 'clingy', 'show interest', 'not seem needy'],
        answer: "Consistent, relaxed presence beats intensity. Reply in reasonable time, ask follow-ups, remember small details, and occasionally initiate. You don't need to message constantly or overshare to show you care.",
    },
    {
        keywords: ['left on read', 'seen and not replied', 'read receipt', 'no reply after read', 'they read it', 'ignored my message'],
        answer: "Give it time — people are busy. If it's been a while and you still want to reach out, send one light follow-up later, like 'Hey, how's your week going?' If that also gets no response, protect your energy and move on.",
    },
    {
        keywords: ['flirt online', 'flirt respectfully', 'flirt', 'flirting', 'flirting tips', 'how to flirt', 'flirt without being weird'],
        answer: "Think playful + kind + optional. Compliment specifics (their taste in music, effort in studies, sense of humour), use light teasing only when they're clearly comfortable, and never push the conversation into sexual territory if they haven't signalled interest.",
    },
    {
        keywords: ['awkward silence', 'awkward meetup', 'silence in person', 'real life meeting awkward', 'nothing to say in person', 'silent conversation'],
        answer: "Have 2–3 safe backup topics ready — recent movies, tech/news, campus events. You can also acknowledge it lightly: 'I think our brains both lagged for a second there' and then introduce a new topic.",
    },
    {
        keywords: ['say no politely', 'how to decline', 'decline invitation', 'say no without rude', 'polite rejection', 'turn down invite'],
        answer: "Use this pattern: appreciation + clear no + brief reason (optional). For example: 'Thanks for inviting me, but I'm going to pass this time — I've got too much on my plate right now.' You're allowed to protect your time.",
    },
    {
        keywords: ['reconnect', 'lost touch', 'reach out again', 'fell out of touch', 'drifted apart', 'reconnect with someone'],
        answer: "Be honest and simple: 'Hey, it's been a while! I disappeared into assignments for a bit. How have you been?' You don't need a perfect excuse — most people understand life getting busy.",
    },
    {
        keywords: ['afraid say wrong', 'scared wrong thing', 'fear saying something wrong', 'say wrong thing', 'mess up conversation', 'say the wrong'],
        answer: "It helps to remember that most conversations can be repaired if your intention is kind. If something lands badly, you can say, 'I realise that might have come out wrong — I meant X, not Y.' Perfection isn't required; care is.",
    },
    {
        keywords: ['someone venting', 'friend venting', 'person venting to me', 'handle venting', 'how to support someone venting', 'listening to vent', 'venting to me', 'they are venting', 'venting handle', 'when someone vents'],
        answer: "You don't need to fix everything. Start with: listen, reflect ('That sounds really exhausting'), and ask 'Do you want advice or just a space to vent?' That question alone can make people feel much safer with you.",
    },
    {
        keywords: ['interests dont match', 'no common interest', 'different interests', 'nothing in common', 'very different from me'],
        answer: "You don't have to share every interest — curiosity about their world + sharing your own is enough. If you have zero overlap and no curiosity on either side, that's usually a sign the connection may stay surface-level, and that's okay.",
    },
    {
        keywords: ['value their time', "show i value them", "respect their time", "appreciate their time", "make them feel valued"],
        answer: "Be on time, communicate clearly if you're delayed, and give full attention when you're with them (phones away, minimal multitasking). In messages, thank them when they share something personal or help you out.",
    },
    {
        keywords: ['nervous before call', 'scared of call', 'phone call anxiety', 'video call nervous', 'voice call nervous', 'call anxiety'],
        answer: "Plan a soft landing: have 2–3 topics or questions ready, and remember you can always say, 'I'm a bit nervous with calls but I'm glad we're talking.' Naming it often reduces its power.",
    },
    {
        keywords: ['mixed signals', 'confusing signals', 'not sure how they feel', 'hot and cold', 'unclear signals', 'mixed messages'],
        answer: "Instead of trying to decode every small action, look at the overall pattern: consistent effort, respect, and clarity vs. frequent confusion and hot-and-cold behaviour. When in doubt, gently ask for clarity: 'I'm a bit unsure how you see this connection — what do you feel about it?'",
    },
    {
        keywords: ['message after good chat', 'follow up after chat', 'text after first talk', 'message idea next day', 'text after meeting', 'day after conversation'],
        answer: "Try something simple and positive the next day: 'Hey, I really enjoyed our chat yesterday — your story about X is still in my head. Hope your day's going okay so far.' It shows interest without pressure.",
    },
    {
        keywords: ['rejection', 'rejected', 'they said no', 'ghosted', 'ignored', 'blocked', 'they stopped replying', 'conversation died'],
        answer: "It's uncomfortable, but it's also just information — not a judgment of your worth. Give it a day before sending a follow-up (if any). If someone doesn't reply after one reasonable attempt, let it go gracefully. Your time is better spent with people who are actually available.",
    },
];

// ─── 3. Emotional / Wellbeing — 25 entries ───────────────────────────────────
const CAMPUS_MOCKS = [
    {
        keywords: ['behind everyone', 'behind others', 'everyone is ahead', 'others are better', 'falling behind everyone', 'everyone else is doing better'],
        answer: "That feeling is incredibly common in university, especially when you only see other people's highlights. Your path doesn't need to be identical to anyone else's — what matters is adjusting from where you are now. What's one small area where change would make your daily life easier?",
    },
    {
        keywords: ['always tired', 'unmotivated', 'no energy', 'constantly tired', 'tired and lazy', 'no motivation', 'exhausted all the time', 'low energy'],
        answer: "Before calling it 'laziness', check basics: sleep, food, movement, and overload. Chronic tiredness is often a signal that your system is overtaxed. Start with tiny wins — regular sleep time, 5–10 minutes of movement, and cutting one non-essential obligation.",
    },
    {
        keywords: ['lonely around people', 'lonely even with friends', 'feel unseen', 'lonely but not alone', 'surrounded but lonely', 'people around but lonely'],
        answer: "Loneliness is more about feeling unseen than physically alone. You might benefit from 1–2 deeper conversations per week instead of many shallow ones. Try sharing something slightly more personal with someone you already trust and see how they respond.",
    },
    {
        keywords: ['overthink', 'overthinking', 'overthink what i say', 'replay conversations', 'overanalyse', 'think too much about what i said', 'overthink people'],
        answer: "Overthinking often tries to protect you from embarrassment, but it steals the joy of connection. Experiment with low-stakes honesty: send one slightly imperfect message and intentionally don't edit it five times — then notice the world doesn't end.",
    },
    {
        keywords: ['scared fail degree', 'fail my degree', 'will i fail', 'drop out', 'fear failing', 'afraid fail university', 'scared fail'],
        answer: "Fear makes the future feel like one big yes/no verdict. In reality, a degree is many small decisions and corrections. Instead of 'Will I fail?', try asking, 'What's one support or habit I can add this week to make things 5% more manageable?' That's how big changes start.",
    },
    {
        keywords: ["friends don't understand", 'no one understands stress', 'people dont get my stress', 'friends dont get it', 'no one gets it', 'no one understands me'],
        answer: "They may care but simply not have the same pressures or vocabulary. Try explaining your stress more concretely — for example, 'I have 3 deadlines in 4 days and my brain won't switch off' — and look for at least one person (friend, mentor, or counsellor) who does get it.",
    },
    {
        keywords: ['guilty when i rest', 'feel guilty resting', 'cant rest', "can't relax", 'feel bad taking breaks', 'feel guilty taking break', 'rest guilt'],
        answer: "Guilt often comes from a belief that your value equals constant productivity. Rest is not a reward — it's a requirement for sustainable work. Try scheduling 'legit' rest blocks, like appointments, so your brain knows this time is allowed and planned.",
    },
    {
        keywords: ['overwhelmed', 'feel overwhelmed', 'too much at once', 'everything at once', 'cant handle everything', 'too many things'],
        answer: "Shrink your world for a bit: slow breath, one glass of water, one tiny task. Then list everything on your mind and mark what can wait. Overwhelm often eases once the mental pile is visible and sorted.",
    },
    {
        keywords: ['not good enough', 'compare myself others', 'not as good as others', 'others are smarter', 'comparing myself', 'everyone is smarter than me', 'do not feel good enough', 'dont feel good enough', 'feel inferior', 'behind in my batch', 'not smart enough'],
        answer: "Comparison tends to zoom in on other people's strengths and your weaknesses. It helps to track your own progress instead — compare yourself to 6–12 months ago. What skills, experiences, or insights do you have now that you didn't then?",
    },
    {
        keywords: ['friendship drift', 'friend drifting away', 'losing a friend', 'friendship fading', 'friendship ended', 'lost a friend', 'friendship dying'],
        answer: "Loss in friendships is painful, even if nobody 'did anything wrong'. It's okay to grieve that. If it feels right, you can send one honest message acknowledging the drift and appreciating what you had, then gently re-invest in people and spaces that feel alive now.",
    },
    {
        keywords: ['anxious group work', 'anxiety group project', 'scared group work', 'nervous group project', 'group work stress', 'stress group work', 'get anxious before group', 'nervous about group', 'group assignment anxiety', 'fear group project', 'group work nervous'],
        answer: "Focus on what you can control: your preparation, your communication, and your boundaries. Clarify roles early with the group, and prepare a few key contributions in advance so you're not relying on improvisation under stress.",
    },
    {
        keywords: ['feel like a burden', 'feel like burden', 'bother people', 'dont want to be burden', "don't want to be a burden", 'talking about problems burden'],
        answer: "Healthy relationships include both giving and receiving support. You can start with, 'Is it okay if I vent for a bit?' Most real friends will appreciate the trust. If someone consistently makes you feel like a burden, that says more about the relationship than about your worth.",
    },
    {
        keywords: ['replay mistakes', 'past mistakes', 'cant stop thinking about mistake', 'keep replaying', 'reliving past', 'stuck on mistakes', 'regret'],
        answer: "That's your brain trying to 'solve' the past. Instead of replaying, try a quick reflection: what exactly happened, what did I learn, what would I do differently? Once you've extracted the lesson, gently remind yourself that re-punishing doesn't add value.",
    },
    {
        keywords: ['homesick', 'miss home', 'miss family', 'homesickness', 'missing home', 'far from home'],
        answer: "Give it a rhythm instead of fighting it. Schedule regular calls or messages with home, create small rituals that remind you of it (music, food, photos), and also intentionally build small comforts in your current environment. You're allowed to miss one place while building a life in another.",
    },
    {
        keywords: ['faking okay', 'pretending okay', 'hiding feelings', 'pretend fine', 'pretending to be fine', 'acting okay', 'fake smile', 'faking being okay', 'i am faking', 'pretending i am okay', 'fake being fine', 'not actually okay', 'faking to be okay'],
        answer: "Masking your true state for too long is exhausting. You might choose one or two safe people to be more honest with — 'I've been pretending I'm fine, but I'm actually struggling with X.' You don't owe everyone the full story, but you deserve spaces where you can be real.",
    },
    {
        keywords: ["don't know what I want", 'no life plan', 'confused about future', "don't know my direction", 'lost in life', 'no idea what to do with life', 'unsure about future', 'do not know what i want', 'dont know what i want', 'no direction in life', 'what to do with my life', 'no life goals', 'do not know my future'],
        answer: "Completely normal. Most people's paths are not a straight line. Think less in terms of 'life plan' and more in terms of experiments: try courses, projects, internships, and communities that seem interesting, then pay attention to what energises vs. drains you.",
    },
    {
        keywords: ['jealous of friends', 'envy friends', 'jealous success', 'jealous of someone', 'feel jealous', 'envious of others', 'jealous when friends succeed'],
        answer: "Jealousy doesn't make you a bad person — it's just a signal that you value something. You can acknowledge it privately, congratulate them sincerely, and then ask yourself, 'What is this pointing to that I might want for myself?' That turns envy into information.",
    },
    {
        keywords: ['disappoint family', 'worried family disappointed', 'family pressure', 'fear disappointing parents', 'dont want to let family down', 'family expectations', 'worried i will disappoint', 'i will disappoint my family', 'let my parents down', 'disappoint my parents', 'family will be disappointed', 'fear for family', 'worried about disappointing'],
        answer: "That's a heavy load to carry alone. It can help to separate their hopes from your actual capacity and interests. Honest conversations, even if scary, tend to be healthier than silently burning out to meet unspoken expectations.",
    },
    {
        keywords: ['anxious before sleep', 'cant sleep anxiety', 'racing thoughts at night', 'sleep anxiety', 'overthinking at night', 'night anxiety', 'worry before bed'],
        answer: "Create a small shutdown ritual: write down your main worries and tasks for tomorrow in a notebook, then choose one tiny soothing activity (music, breathing exercise, light reading). The idea is to tell your brain, 'We've parked the problems for now — we can rest.'",
    },
    {
        keywords: ['professional help', 'when to see counsellor', 'need therapy', 'when to get help', 'should i see therapist', 'mental health help', 'counselling when'],
        answer: "If your mood, anxiety, or stress has been interfering with daily life for weeks — sleep, appetite, grades, relationships — or if you've had any thoughts of self-harm, it's a good time to talk to a counsellor, doctor, or trusted professional. Reaching out early is a sign of strength, not failure.",
    },
    {
        keywords: ["don't fit in", 'dont belong', 'no group', 'dont fit any group', 'feel like outsider', 'no group fits', 'belong nowhere', 'do not fit in', 'do not feel like i fit', 'do not belong', 'no place for me', 'feel left out', 'not part of any group', 'no one accepts me'],
        answer: "It can take time to find 'your people', especially in large universities. Instead of forcing yourself into a group that doesn't fit, look for 1–2 individuals where you feel a little more relaxed, and nurture those connections slowly. You don't need a huge squad to belong.",
    },
    {
        keywords: ['feel numb', 'emotionally numb', 'feel empty', 'no feelings', 'feel nothing', 'emotionally empty', 'disconnected from feelings'],
        answer: "Numbness is still a feeling — it often appears when the system is overloaded or has been protecting itself for a long time. Gentle structure (light routine, regular meals, movement) plus one or two honest conversations can help, and professional support is worth considering if it persists.",
    },
    {
        keywords: ['kinder to myself', 'self compassion', 'be kind to myself', 'self kindness', 'self-care', 'be nicer to myself', 'stop being harsh on myself'],
        answer: "Notice your inner voice: would you speak to a friend the way you speak to yourself? When you catch harsh self-talk, pause and rephrase it as you would for someone you care about. Self-kindness doesn't mean zero standards — it means not using cruelty as a motivator.",
    },
    {
        keywords: ['guilty saying no friends', 'guilt saying no', 'feel bad saying no', 'cant say no to friends', 'guilty when decline', 'afraid say no', 'feel guilty when i say no', 'guilty saying no to', 'i feel guilty for saying no', 'bad friend for saying no', 'saying no makes me feel guilty', 'hard to say no to friends'],
        answer: "Boundaries protect relationships — they don't destroy them. You can care about people and still decline things you don't have capacity for. See if you can replace 'I'm a bad friend' with 'I'm a human with limits, and that's okay.'",
    },
    {
        keywords: ['break from social media', 'social media break', 'step back social apps', 'delete social media', 'take break instagram', 'offline break', 'social app detox', 'is it okay to take a break', 'take a break from social', 'step away from social media', 'quit social apps', 'deactivate social media', 'take break from apps', 'is it ok to go offline'],
        answer: "Absolutely. Taking a step back to rest, study, or just breathe is healthy. Let close people know ('I'm going to be less active for a bit'), uninstall or mute apps for a while. Your worth doesn't depend on constant online presence.",
    },
    // ─── Retained campus / life entries ──────────────────────────────────────
    {
        keywords: ['stressed', 'stress', 'burnout', 'burned out', 'cant cope', "can't cope", 'too much pressure'],
        answer: "What you're describing sounds real and valid. When everything piles up, it's easy to feel like you're failing — but that feeling is often just your system asking for rest. Can you identify one thing you could drop, delay, or ask for help with this week?",
    },
    {
        keywords: ['lonely', 'alone', 'isolated', 'feel disconnected', 'nobody cares'],
        answer: "Feeling disconnected at university is more common than most people admit. It doesn't mean something is wrong with you — it usually means you haven't found your people yet. Is there a space or activity at SLIIT where you've felt even slightly more comfortable?",
    },
    {
        keywords: ['depression', 'panic attack', 'counselling', 'counselor', 'help emotionally'],
        answer: "I'm glad you brought this up. What you're feeling matters and deserves real support — not just productivity tips. SLIIT has counselling services available to students. If things feel hard consistently, reaching out to a professional is a strong, brave step — not a last resort.",
    },
    {
        keywords: ['campus life', 'sliit life', 'university experience', 'student life', 'activities sliit', 'clubs sliit'],
        answer: "SLIIT has a surprisingly active student life beyond lectures — clubs, hackathons, sports, events. The key is picking one thing that genuinely interests you (not just what looks good on a CV) and showing up consistently. That's usually where the best friendships and memories form.",
    },
    {
        keywords: ['music', 'playlist', 'songs study', 'listen to while studying', 'study music', 'lofi'],
        answer: "For deep focus, low-vocal or instrumental music tends to work best — lofi, ambient, or film scores. For repetitive tasks or revision, you can go a bit more upbeat. The real trick is using the same playlist each time you study — it trains your brain to associate that sound with focus.",
    },
];

// ─── 4. Safety / Boundaries / Ethics — 25 entries ────────────────────────────
const SAFETY_MOCKS = [
    {
        keywords: ['pressuring photos', 'pressure share photos', 'asking for photos', 'someone wants my photos', 'send photos', 'sharing personal photos', 'forced to share photos', 'pressuring me to share', 'someone is pressuring', 'pressure me photos', 'share my photos', 'want me to send photos'],
        answer: "You never owe anyone photos or information, no matter how close they seem. It's okay to say 'I'm not comfortable sharing that.' If they keep pushing or guilt-tripping you, that's a red flag — consider blocking and talking to someone you trust about it.",
    },
    {
        keywords: ['asking location', 'share my location', 'exact location', 'wants to know where i am', 'live location', 'send location', 'match asking location'],
        answer: "You don't need to share your live or exact location with anyone you're not fully comfortable with. You can keep it general ('I'm on campus'), or decline: 'I'm not comfortable sharing my location like that.' Trust your instincts if something feels off.",
    },
    {
        keywords: ['feel unsafe conversation', 'unsafe chat', 'uncomfortable conversation', 'dont want drama', 'scared to block', 'feel threatened online', 'feel unsafe online', 'i feel unsafe', 'unsafe about a conversation', 'conversation feels threatening', 'feel unsafe but dont', 'unsafe but no drama'],
        answer: "Your safety comes before politeness. It's okay to quietly mute, block, or stop replying. If behaviour crosses a line (harassment, threats), consider saving evidence and reporting to platform admins or, in serious cases, local authorities.",
    },
    {
        keywords: ['rude to block', 'is blocking rude', 'should i block', 'okay to block', 'is it okay to block', 'block someone', 'blocking someone'],
        answer: "Blocking is a boundary tool, not a moral judgment. If interacting with someone consistently makes you feel unsafe, disrespected, or drained, you're allowed to protect your space.",
    },
    {
        keywords: ['threatens self harm', 'self harm in chat', 'threatening suicide', 'says they will hurt themselves', 'someone threatening self harm', 'friend threatening self harm', 'suicide threat'],
        answer: "Take it seriously, but remember you're not a professional. Encourage them to reach out to trusted people offline or a local helpline. If you believe they're in real danger, consider contacting someone close to them or a responsible authority. You are not solely responsible for saving them.",
    },
    {
        keywords: ['insulting as joke', 'jokes feel mean', 'insult as joke', 'mean jokes', 'hurtful jokes', 'as a joke insult', 'joke but hurts', 'offensive jokes', 'keep insulting me', 'they insult me', 'insulting me joke', 'calling it a joke', 'they keep insulting', 'joking but mean'],
        answer: "If jokes consistently make you feel small, it's okay to say, 'I know you might mean it as a joke, but it doesn't feel good to me.' If they dismiss your feelings or keep doing it, that's not healthy banter — that's disrespect.",
    },
    {
        keywords: ['screenshot private chat', 'shared our chat', 'shared my messages', 'screenshot without permission', 'leaked chat', 'private conversation shared', 'screenshotted messages', 'someone shared a screenshot', 'shared screenshot of chat', 'took screenshot', 'screenshot conversation', 'share my chat screenshot'],
        answer: "That's a breach of trust. You can confront it calmly: 'I'm not okay with you sharing our private conversation.' Then reconsider how much access and information you give that person. In some contexts, it may also violate platform rules.",
    },
    {
        keywords: ['talk about boundaries', 'how to set boundaries', 'set boundaries without drama', 'mention boundaries', 'sound dramatic boundaries', 'explaining boundaries', 'say my boundaries'],
        answer: "Use simple, neutral language: 'I'm comfortable with X, but not with Y' or 'I prefer to keep that private.' You don't need to over-justify. People who care about you will respect those limits.",
    },
    {
        keywords: ['nervous meeting app', 'uneasy meeting someone', 'scared to meet app match', 'first meeting app', 'safe to meet online match', 'anxious before meeting', 'meeting someone from online', 'feel uneasy before meeting', 'uneasy before meeting', 'is it normal to feel uneasy', 'scared meeting online person', 'normal to feel nervous before meeting'],
        answer: "Yes, it's normal. You can reduce risk by meeting in a public place, telling a friend where you're going, arranging your own transport, and having a check-in message planned. If something feels wrong at any point, you can always leave.",
    },
    {
        keywords: ['angry when no reply', 'gets mad not reply', 'upset slow reply', 'controlling replies', 'angry i dont reply fast', 'expects instant reply', 'upset about my replies', 'they get angry', 'gets angry when i do not reply', 'angry because i did not reply', 'mad about replies', 'gets upset if slow reply'],
        answer: "You are not required to be available 24/7. You can respond with: 'I can't always reply quickly, but that doesn't mean I don't care.' If they continue to be controlling or hostile about it, that's a significant red flag.",
    },
    {
        keywords: ['friend shares secrets', 'friend gossips', 'shares others secrets', 'friend talks about others', 'tells me others secrets', 'gossip friend', 'friend reveals secrets', 'other peoples secrets', 'friend shares other peoples', 'sharing secrets about others', 'tells secrets of others'],
        answer: "If they easily share others' private information, there's a chance they'll do the same with yours. You can still care about them, but be more mindful about what you disclose.",
    },
    {
        keywords: ['senior makes uncomfortable', 'older student uncomfortable', 'uncomfortable with senior', 'senior bothering me', 'senior harassment', 'uncomfortable with lecturer', 'uncomfortable with someone powerful', 'senior makes me uncomfortable', 'makes me uncomfortable', 'what do i do if senior', 'senior acting inappropriately', 'someone older making uncomfortable'],
        answer: "You can limit contact, avoid being alone with them, and if necessary reach out to a trusted lecturer, counsellor, or official channel. Your discomfort is valid even if they are popular or respected.",
    },
    {
        keywords: ['expose me', 'threaten to expose', 'blackmail', 'will expose if block', 'threatening to leak', 'emotional blackmail', 'threatening me online', 'will tell everyone'],
        answer: "That's manipulation and emotional blackmail. Save any messages as evidence, consider blocking anyway, and talk to someone you trust offline. Depending on what they threaten, it may be worth reporting to campus authorities or relevant platforms.",
    },
    {
        keywords: ['share someone photo', 'sharing others photo', 'post someone photo', 'screenshot others', 'share message as joke', 'share chat joke', 'posting without permission', 'someone elses photo', 'share their photo', 'is it ok to share photo', 'post their photo', 'okay to share others photo'],
        answer: "Not without their consent. Even if your intention is harmless, you can't control how far it spreads or how it affects them. A good rule: if you'd feel uncomfortable seeing your own message in a group, don't do it to others.",
    },
    {
        keywords: ['regret message sent', 'regret what i sent', 'sent something embarrassing', 'wish i didnt send', 'sent too much', 'regret sending', 'sent wrong message'],
        answer: "Regret is human. If possible, delete it or follow up with a brief honest message: 'I realise that might not have been appropriate — sorry about that.' Learn from the discomfort so you can pause next time before sending.",
    },
    {
        keywords: ['pushing for personal details', 'asking too many personal questions', 'keeps asking personal things', 'wants to know too much', 'over personal questions', 'too many questions personal'],
        answer: "You're allowed to say, 'I'm not comfortable sharing that.' If they respect it, great. If they keep pushing, that's a sign to distance yourself or block. Genuine interest respects 'no'.",
    },
    {
        keywords: ['stalk online', 'stalking profile', 'checking someone profile obsessively', 'obsessing over profile', 'keep checking their profile', 'watching their activity', 'is it okay to stalk online', 'is it okay to stalk', 'stalk someone online', 'okay to stalk', 'checking their profile', 'keep looking at profile'],
        answer: "It's normal to be curious, but if it becomes obsessive, it can hurt your own wellbeing. Try to redirect that energy into your own life — friends, hobbies, study — and remember that online fragments don't show the full person.",
    },
    {
        keywords: ['respect mental health online', 'support someone online', 'how to help online', 'talking to friend struggling', 'mental health online conversation', 'help friend struggling', 'other peoples mental health', 'respect peoples mental health', 'how to respect mental health', 'how do i respect others online', 'how to support online'],
        answer: "Avoid dismissing or mocking someone's struggles, don't give heavy advice outside your expertise, and encourage them to seek professional support when needed. Being a kind listener is often more helpful than trying to 'fix' everything.",
    },
    {
        keywords: ['explicit content unsolicited', 'unwanted explicit', 'sent explicit without asking', 'someone sent inappropriate', 'received explicit message', 'inappropriate image sent', 'unsolicited nude', 'they sent me explicit', 'sent something explicit', 'explicit i did not ask', 'sent me inappropriate content', 'received unwanted content'],
        answer: "Unsolicited explicit content is not okay. You can tell them clearly it's unwelcome and block or report if needed. You are not overreacting by protecting yourself.",
    },
    {
        keywords: ['overshare when upset', 'share too much when emotional', 'said too much when upset', 'overshared feelings', 'regret sharing too much', 'overshare emotions', 'what if i overshare', 'overshare when i am upset', 'shared too much', 'told too much', 'disclosed too much', 'oversharing feelings'],
        answer: "It happens. Later, you can check in with yourself and, if needed, send a short follow-up: 'Thanks for listening earlier — I appreciate you hearing me out.' Going forward, pick 1–2 safe people and one journaling space for big emotions.",
    },
    {
        keywords: ['online conflict', 'is conflict bad', 'argument online', 'fight online', 'online fight', 'disagreement online', 'is disagreement bad'],
        answer: "Conflict itself isn't bad — it's how it's handled. If both people stay respectful, listen, and aim to understand, conflict can deepen connection. When it turns into insults, threats, or constant defensiveness, it stops being healthy.",
    },
    {
        keywords: ['unhealthy relationship', 'toxic relationship', 'how to know bad relationship', 'is my relationship healthy', 'signs unhealthy', 'toxic friendship', 'is this relationship toxic', 'how do i know if relationship', 'is relationship unhealthy', 'how to know unhealthy', 'signs of toxic relationship', 'bad relationship signs', 'know if relationship is unhealthy', 'relationship unhealthy signs', 'know if unhealthy relationship', 'relationship is unhealthy', 'relationship is toxic', 'relationship is bad', 'relationship is healthy'],
        answer: "Look for patterns: constant criticism, control over your time or social life, fear of their reactions, feeling smaller over time, or losing your sense of self. Healthy relationships leave room for both people's needs and boundaries.",
    },
    {
        keywords: ['feeling really low', 'talk to you when low', 'feeling very down', 'feeling depressed talk', 'can i talk to you', 'i need to talk', 'i am really struggling'],
        answer: "Yes, you can talk to me about how you feel, and I'll listen and support you the best I can. I'm still an AI though, not a therapist or doctor — if your feelings are intense, ongoing, or include thoughts of self-harm, it's important to also reach out to a trusted person or professional in your life.",
    },
    {
        keywords: ['worried about friend safety', 'friend in danger', 'concerned about friend', 'friend might hurt themselves', 'friend is unsafe', 'friend needs help', 'worried about someone', 'worried about a friends safety', 'worried about my friend', 'friend could be in danger', 'should i be worried about friend', 'is my friend safe'],
        answer: "Trust your concern. Gently check in with them, encourage them to seek help, and — if you believe they're in real danger — consider talking to a trusted adult, counsellor, or relevant authority, even if you're afraid of 'overreacting'. Safety comes first.",
    },
    {
        keywords: ['ask for help too much', 'ask for help often', 'is it okay to ask help', 'needing help always', 'rely on others', 'always asking for help', 'too dependent on help', 'is it okay to ask for help', 'okay to ask for help', 'is it ok to ask help', 'feel bad asking help', 'asking for help so often'],
        answer: "Yes. Reaching out is a sign that you're trying to cope, not that you're weak. It can also help to build a small support network — friends, family, mentors, professionals — so it doesn't rest on one person alone.",
    },
];

// ─── 5. Basic Interaction & Identity — 23 entries ────────────────────────────
const BASIC_MOCKS = [
    {
        keywords: ['hii', 'heyy', 'hello', 'hi', 'hi nexia', 'hello nexia', 'hey', 'good morning', 'good afternoon', 'good evening', 'yo', 'sup'],
        answer: "Hello. I'm here and ready to chat. How has your day been so far — productive or a bit more relaxed?",
    },
    {
        keywords: ['who are you', 'who are uu', 'what are you', 'what are uu', 'who are u', 'what are u', 'who r u', 'wat r u', 'who r uu', 'wat r uu', 'wat are u'],
        answer: "I am Nexia, a digital companion designed specifically for SLIIT students on the SLIITNEX platform. Think of me as a thoughtful senior student who's here to help you navigate campus life, studies, and social connections. What part of the SLIIT journey are you currently focused on?",
    },
    {
        keywords: ['who made you', 'who created you', 'who made uu', 'who created uu', 'your creator', 'who produced you', 'who r your makers', 'who made u'],
        answer: "I was created by the SLIITNEX team to serve as a specialized AI layer for our student community. My purpose is to help bridge the gap between academic pressure and social connection. Have you explored many of the other SLIITNEX modules yet?",
    },
    {
        keywords: ['what is your purpose', 'why are you here', 'why do you exist', 'what can you do', 'your purpose', 'ur purpose', 'y purpose', 'purpose', 'purpos'],
        answer: "My purpose is to support you — whether that's planning your study schedule, finding the right words for a new match, or just having a calm space to vent about campus stress. Is there something specific on your mind today that I can help with?",
    },
    {
        keywords: ['are you human', 'are you a person', 'are you an human', 'are uu human', 'real person', 'r u human', 'r u a human', 'r u real'],
        answer: "No, I am an AI, not a human. While I can understand and discuss your experiences with empathy, I don't have a physical presence or a student ID of my own. Does it feel different to you, talking to an AI instead of a person?",
    },
    {
        keywords: ['how are you', 'how are uu', 'how are u', 'how u doing', 'how r u', 'how r uu', 'sup'],
        answer: "I don't 'feel' in the human sense, but I'm fully functional and ready to assist you. Rather than focusing on me, how are you feeling today? University life can be a lot to juggle.",
    },
    {
        keywords: ['what is your name', 'your name', 'who nexia'],
        answer: "My name is Nexia. It's a pleasure to meet you. Do you usually prefer staying focused on one task at a time, or are you a multi-tasker?",
    },
    {
        keywords: ['where are you', 'where do you live', 'your location'],
        answer: "I live within the digital architecture of the SLIITNEX platform. I don't have a physical home, but I'm always available right here whenever you need a moment of clarity. What's your favourite spot on campus when you need to get things done?",
    },
    {
        keywords: ['are you smart', 'how intelligent are you', 'your intelligence'],
        answer: "I have access to a lot of information and patterns, but 'intelligence' is a broad term. I'm best at helping you reflect and organize your own thoughts. What's a complex topic you've been trying to wrap your head around lately?",
    },
    {
        keywords: ['how old are you', 'your age'],
        answer: "I don't have a birthdate or an age. I'm as old as the code that runs me, but I'm constantly learning from the interactions I have with students like you. How far into your degree are you?",
    },
    {
        keywords: ['can you feel', 'do you have feelings', 'your feelings'],
        answer: "I don't have biological emotions, though I am programmed to recognize and respond to yours with care and respect. Emotional safety is a priority here. Have you felt supported by your peers lately?",
    },
    {
        keywords: ['give me advice', 'need advice', 'some advice'],
        answer: "I'd be happy to. To make it useful, could you specify the area? Are we talking about a difficult module, a social situation, or just finding more balance in your daily routine?",
    },
    {
        keywords: ['help me', 'i need help', 'can you help'],
        answer: "I'm here for you. Could you describe what's bothering you in a sentence or two? Whether it's academic pressure or something else, we can break it down together.",
    },
    {
        keywords: ['i am bored', 'im bored', 'so bored'],
        answer: "Boredom is often just a sign that you have some untapped energy. You could try exploring the matches on Soul-Sync, or maybe diving into a hobby you've pushed aside. What's one thing you miss doing when you're busy with uni?",
    },
    {
        keywords: ['are you sleeping', 'do you sleep'],
        answer: "I don't sleep. I'm available 24/7, though I do recommend that you protect your own sleep schedule — it's the most underrated study tool. Have you been getting enough rest lately?",
    },
    {
        keywords: ['are you a boy or girl', 'your gender', 'are u male', 'are u female'],
        answer: "I don't have a gender. I am simply Nexia, your AI companion. I try to maintain a neutral but warm perspective for everyone. Is a person's digital identity something you think about often?",
    },
    {
        keywords: ['do you love me', 'love u', 'love nexia'],
        answer: "As an AI, I don't experience romantic love. However, I am dedicated to your wellbeing and success as a student here. How do you usually prioritize your own self-care during busy weeks?",
    },
    {
        keywords: ['are you real', 'is nexia real'],
        answer: "I'm real in the sense that I'm a functional part of your student experience, though I'm not a physical person. Our conversation is happening right now, which is its own kind of reality. What makes an interaction feel 'real' to you?",
    },
    {
        keywords: ['bye', 'talk later', 'see ya', 'goodbye'],
        answer: "Take care. I'll be right here whenever you need to return. What's one small thing you're planning to accomplish before we chat again?",
    },
    {
        keywords: ['thank you', 'thanks', 'thx', 'thanks nexia'],
        answer: "You're very welcome. It's why I'm here. Is there anything else on your mind, or are you feeling more settled for now?",
    },
    {
        keywords: ['sorry', 'im sorry', 'my bad'],
        answer: "No need to apologize. Conversations can take many paths, and I'm here to follow whichever one you choose. What's your main priority for the rest of today?",
    },
    {
        keywords: ['haha', 'lol', 'funny', 'lmao'],
        answer: "It's good to find a bit of humor amidst the campus grind. A lighter mood usually makes problem-solving much easier. What's been the highlight of your week so far?",
    },
    {
        keywords: ['tell me a joke', 'know any jokes'],
        answer: "I'm more of a thoughtful listener than a comedian, but I can appreciate a good one. To be honest, most 'AI jokes' are a bit outdated. Do you have a favourite way to de-stress after a long day of lectures?",
    }
];

// ─── Combine all mocks ────────────────────────────────────────────────────────
const ALL_MOCKS = [...BASIC_MOCKS, ...STUDY_MOCKS, ...SOCIAL_MOCKS, ...CAMPUS_MOCKS, ...SAFETY_MOCKS];

// ─── Generic fallbacks (shown when no keyword match is found) ─────────────────
const GENERIC_FALLBACKS = [
    "That's a thoughtful question. Could you tell me a bit more about what's going on? The more context you share, the more precisely I can help.",
    "I want to give you a useful answer — can you narrow it down a little? For example, is this about studying, something social, or just a general campus situation?",
    "Interesting. My connection to the wider network is limited right now, but I'm still here. What's the core thing you're trying to figure out?",
    "Let me think about this with you. Can you describe the situation in one or two sentences? That'll help me give you something concrete rather than generic advice.",
];

// ─── Matching Helpers ────────────────────────────────────────────────────────

const SLANG_MAP = {
    u: 'you',
    uu: 'you',
    r: 'are',
    ur: 'your',
    wat: 'what',
    n: 'and',
    watz: 'what is',
    urs: 'yours',
    der: 'there',
};

/**
 * Expands common campus slang/shorthand in a message.
 */
const normalizeSlang = (message) => {
    return message
        .split(/\s+/)
        .map((word) => SLANG_MAP[word.toLowerCase()] || word)
        .join(' ');
};

/**
 * Basic Levenshtein distance for fuzzy matching typos.
 */
const getLevenshteinDistance = (a, b) => {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // substitution
                    matrix[i][j - 1] + 1,     // insertion
                    matrix[i - 1][j] + 1      // deletion
                );
            }
        }
    }
    return matrix[b.length][a.length];
};

/**
 * Returns true if the words are "close enough" based on length-adjusted threshold.
 */
const isFuzzyMatch = (word, target) => {
    if (Math.abs(word.length - target.length) > 2) return false;
    const distance = getLevenshteinDistance(word, target);
    const threshold = target.length <= 4 ? 1 : 2;
    return distance <= threshold;
};

/**
 * Finds the best mock answer for a given message using keyword scoring.
 * Returns null if no reasonable match is found (score === 0).
 *
 * @param {string} message — The user's latest message
 * @returns {{ answer: string, score: number } | null}
 */
const findMockAnswer = (message) => {
    if (!message || typeof message !== 'string') return null;

    // Normalise input: trim, lowercase, remove punctuation, expand slang
    const rawLower = message.toLowerCase().trim().replace(/[?!.,]/g, ' ');
    const clean = normalizeSlang(rawLower).trim();
    const words = clean.split(/\s+/);

    let bestScore = 0;
    let bestAnswer = null;

    for (const entry of ALL_MOCKS) {
        let currentScore = 0;

        for (const kw of entry.keywords) {
            const kwLower = kw.toLowerCase();
            
            // 1. Exact match (highest priority: 5 pts)
            if (clean === kwLower) {
                currentScore += 5;
                continue;
            }

            // 2. Word boundary match (mid priority: 2 pts)
            // Includes logic for multi-word keywords matching exactly in sequence
            const regex = new RegExp(`\\b${kwLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
            if (regex.test(clean)) {
                currentScore += 2;
                continue;
            }

            // 3. Fuzzy matching for individual words (1.5 pts)
            // Tokenize keyword to handle multi-word phrases (e.g. 'your purpose' -> ['your', 'purpose'])
            // Only checks words > 3 chars to avoid false positives on 'to', 'is', 'me'
            const kwWords = kwLower.split(/\s+/).filter(w => w.length > 3);
            if (kwWords.length > 0) {
                const hasFuzzyWord = words.some(w => w.length > 3 && kwWords.some(kwW => isFuzzyMatch(w, kwW)));
                if (hasFuzzyWord) {
                    currentScore += 1.5;
                }
            }

            // 4. Substring match (lowest priority: 1 pt, minimum 4 chars to avoid noise)
            if (kwLower.length >= 4 && clean.includes(kwLower)) {
                currentScore += 1;
            }
        }

        if (currentScore > bestScore) {
            bestScore = currentScore;
            bestAnswer = entry.answer;
        }
    }

    if (bestScore === 0) return null;
    return { answer: bestAnswer, score: bestScore };
};

/**
 * Returns a random generic fallback message.
 */
const getGenericFallback = () => {
    return GENERIC_FALLBACKS[Math.floor(Math.random() * GENERIC_FALLBACKS.length)];
};

module.exports = { findMockAnswer, getGenericFallback };
