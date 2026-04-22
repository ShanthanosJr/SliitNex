import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { useSoulSync } from '../../hooks/useSoulSync';
import { setCredentials, updateUser } from '../../redux/slices/authSlice';

const containerVariants = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.12,
        },
    },
};

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const cardVariants = {
    hidden: { opacity: 0, y: 40 },
    show: (i) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.55, ease: 'easeOut', delay: i * 0.1 },
    }),
};

const SoulSyncHomePage = () => {
    const { user, token } = useSelector(state => state.auth);
    const { apiCall, loading } = useSoulSync();
    const dispatch = useDispatch();

    const [isIncognito, setIsIncognito] = useState(user?.isIncognito || false);

    // Refresh trustScore & reputationScore from the server on every SoulSync home visit
    useEffect(() => {
        const refreshScores = async () => {
            try {
                const data = await apiCall('/profile/me', 'GET');
                if (data?.profile) {
                    dispatch(updateUser({
                        trustScore: data.profile.trustScore,
                        reputationScore: data.profile.reputationScore
                    }));
                }
            } catch (err) {
                // Non-critical – silently ignore
            }
        };
        refreshScores();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const toggleIncognito = async () => {
        try {
            const data = await apiCall('/incognito', 'PATCH', { isIncognito: !isIncognito });
            setIsIncognito(data.profile.isIncognito);
            dispatch(setCredentials({ user: data.profile, token }));
        } catch (err) {
            console.error(err);
        }
    };

    const cards = [
        {
            to: '/soulsync/discover',
            bg: 'bg-surface',
            offset: '',
            num: '01',
            label: 'Discovery',
            title: 'Find Matches',
            desc: 'Swipe through a curated stack of suggested ecosystem peers.',
            cta: 'Start Swiping',
        },
        {
            to: '/soulsync/connections',
            bg: 'bg-soft-surface',
            offset: 'lg:translate-y-6',
            num: '02',
            label: 'Network',
            title: 'Your Peers',
            desc: 'Manage your accepted matches, pending requests, bookmarks and groups with peers.',
            cta: 'View Base',
        },
        {
            to: '/soulsync/chat',
            bg: 'bg-surface',
            offset: 'lg:translate-y-12',
            num: '03',
            label: 'Connect',
            title: 'Open Chats',
            desc: 'Engage in meaningful, secure conversations in a private aesthetic environment.',
            cta: 'View Messages',
        },
        {
            to: '/soulsync/nexia',
            bg: 'bg-soft-surface',
            offset: 'lg:translate-y-16',
            num: '04',
            label: 'Companion',
            title: 'Nexia Chatbot',
            desc: 'Your AI campus companion. your Study partner, social guide, and thoughtful presence — always will be available.',
            cta: 'Talk to Nexia',
        },
        {
            to: '/soulsync/profile',
            bg: 'bg-surface',
            offset: 'lg:translate-y-20',
            num: '05',
            label: 'Persona',
            title: 'Your Identity',
            desc: 'Refine your digital presence. Update your persona, aesthetic, hobbies, goals and the rhythm & vibe you seek.',
            cta: 'Update Details',
        },
    ];

    return (
        <div className="theme-soulsync bg-background text-text font-sans min-h-[calc(100vh-64px)] p-4 sm:p-8 md:p-12 mb-0 pb-20">
            <div className="max-w-6xl mx-auto mt-4">
                {/* Animated Header */}
                <motion.div
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="flex justify-between items-center mb-16 pb-4 border-b border-divider"
                >
                    <Link
                        to="/"
                        className="text-sm font-bold tracking-widest uppercase opacity-60 hover:opacity-100 hover:text-primary transition-all duration-300"
                    >
                        &larr; Exit Hub
                    </Link>
                    <motion.div
                        className="flex items-center space-x-4"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.15 }}
                    >
                        <motion.button
                            onClick={toggleIncognito}
                            disabled={loading}
                            whileTap={{ scale: 0.96 }}
                            whileHover={{ scale: 1.04 }}
                            className={`px-4 py-2 text-xs font-bold uppercase tracking-widest border transition-all duration-300 ${isIncognito ? 'bg-primary text-surface border-primary' : 'bg-transparent border-divider text-text hover:border-text'}`}
                        >
                            {isIncognito ? 'Incognito: On' : 'Go Incognito'}
                        </motion.button>
                    </motion.div>
                </motion.div>

                {/* Hero Section */}
                <motion.div
                    className="mb-20 max-w-2xl"
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                >
                    <motion.h1
                        variants={fadeUp}
                        className="font-serif text-5xl md:text-7xl font-normal leading-tight tracking-tight text-primary mb-6"
                    >
                        Curated Connections.
                    </motion.h1>
                    <motion.p
                        variants={fadeUp}
                        className="text-lg md:text-xl font-light text-text-secondary leading-relaxed max-w-lg"
                    >
                        Discover genuine relationships, share your vibe, and build secure connections in a quiet, refined space.
                    </motion.p>
                </motion.div>

                {/* Feature Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
                    {cards.map((card, i) => (
                        <motion.div
                            key={card.to}
                            custom={i}
                            variants={cardVariants}
                            initial="hidden"
                            animate="show"
                            className={card.offset}
                        >
                            <Link
                                to={card.to}
                                className={`group ${card.bg} flex flex-col justify-between p-8 min-h-[300px] border border-divider hover:border-transparent transition-all duration-500 hover:-translate-y-2 hover:shadow-strong block`}
                            >
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-widest text-text-muted mb-6 block">
                                        {card.num} &mdash; {card.label}
                                    </span>
                                    <h2 className="font-serif text-3xl text-primary mb-4 group-hover:text-black transition-colors">
                                        {card.title}
                                    </h2>
                                    <p className="text-sm text-text-secondary leading-relaxed font-light">
                                        {card.desc}
                                    </p>
                                </div>
                                <div className="mt-8 text-xs uppercase tracking-widest border-b border-divider pb-1 w-max group-hover:border-primary transition-colors text-text-muted">
                                    {card.cta} &rarr;
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SoulSyncHomePage;
