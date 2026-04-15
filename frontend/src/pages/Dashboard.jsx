import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

/* ─── Reusable animated section wrapper ─── */
const FadeInSection = ({ children, delay = 0, className = '', direction = 'up' }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: '-80px 0px' });

    const initial = {
        opacity: 0,
        y: direction === 'up' ? 40 : direction === 'down' ? -40 : 0,
        x: direction === 'left' ? 40 : direction === 'right' ? -40 : 0,
    };

    return (
        <motion.div
            ref={ref}
            initial={initial}
            animate={isInView ? { opacity: 1, y: 0, x: 0 } : initial}
            transition={{ duration: 0.75, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

/* ─── Stagger container ─── */
const staggerContainer = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12 } }
};

const staggerItem = {
    hidden: { opacity: 0, y: 36 },
    show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const Dashboard = () => {
    const { user } = useSelector((state) => state.auth);

    const modules = [
        { id: '01', title: 'Uni-Mart', path: '/unimart', description: 'Curated campus inventory & high-priority asset provisioning.', tag: 'Commerce' },
        { id: '02', title: 'Marketplace', path: '/marketplace', description: 'Acquire and distribute within a high-trust verification system.', tag: 'Exchange' },
        { id: '03', title: 'Project Synergy', path: '/synergy', description: 'Align with top-tier talent for precise technical execution.', tag: 'Collaboration' },
        { id: '04', title: 'Soul-Sync', path: '/soulsync', description: 'Meaningful, incognito networking defined by shared aesthetics.', tag: 'Connection' },
    ];

    const features = [
        { title: 'Personalization', desc: 'Interfaces that adapt to your rhythm.' },
        { title: 'Verified Trust', desc: 'Secure ecosystem backed by global scoring.' },
        { title: 'Incognito Social', desc: 'Connect on ideas before identities.' },
        { title: 'Seamless Utility', desc: 'One account for everything you need.' }
    ];

    return (
        <div className="theme-soulsync bg-background text-text font-sans w-full overflow-x-hidden">

            {/* 1. Hero Section */}
            <section className="min-h-[85vh] flex items-center pt-12 pb-24 px-6 md:px-12 lg:px-24 mx-auto w-full lg:max-w-[1400px]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center w-full">

                    {/* Left copy */}
                    <div className="lg:col-span-5 flex flex-col items-start">
                        <motion.span
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.1 }}
                            className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6"
                        >
                            The Campus Ecosystem
                        </motion.span>

                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                            className="font-serif text-6xl md:text-7xl lg:text-8xl font-normal text-primary leading-[1.1] mb-8"
                        >
                            Refined.<br />Unified.<br />Yours.
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.4 }}
                            className="text-text-secondary font-light text-lg mb-12 max-w-sm leading-relaxed"
                        >
                            Welcome, {user?.firstName}. Experience a curated, continuous environment designed to elevate your daily campus interactions from transactions into meaningful connections.
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7, delay: 0.55 }}
                            className="flex flex-wrap gap-6"
                        >
                            <motion.a
                                href="#modules"
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.97 }}
                                className="cursor-pointer px-8 py-4 bg-primary text-background text-xs font-bold uppercase tracking-widest hover:bg-text transition-colors duration-500 hover:shadow-strong"
                            >
                                Explore Services
                            </motion.a>
                            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                                <Link
                                    to="/soulsync"
                                    className="cursor-pointer px-8 py-4 border border-divider text-text text-xs font-bold uppercase tracking-widest hover:border-text transition-colors duration-500 inline-block"
                                >
                                    Enter Soul-Sync
                                </Link>
                            </motion.div>
                        </motion.div>
                    </div>

                    {/* Right image */}
                    <motion.div
                        initial={{ opacity: 0, x: 60 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1, delay: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                        className="lg:col-span-7 relative h-[600px] w-full"
                    >
                        <div className="absolute inset-0 bg-surface shadow-soft rounded-[2px] overflow-hidden">
                            <img src="/images/dashboard/SLIITNEX_hero.png" alt="Minimalist warm interior" className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity duration-1000" />
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* 2. Ecosystem Story Section */}
            <section className="py-32 px-6 md:px-12 lg:px-24 bg-soft-surface w-full">
                <div className="mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center lg:max-w-[1400px]">
                    <FadeInSection delay={0} direction="right" className="order-2 md:order-1 relative h-[500px]">
                        <img src="/images/dashboard/SLIITNEX_synergy.png" alt="Abstract texture" className="w-[85%] h-[90%] object-cover shadow-strong absolute bottom-0 left-0" />
                        <div className="absolute top-0 right-0 w-[60%] h-[70%] bg-surface border border-divider shadow-soft flex items-center justify-center p-8">
                            <p className="font-serif italic text-2xl text-primary text-center">"A quiet space amidst the noise."</p>
                        </div>
                    </FadeInSection>
                    <FadeInSection delay={0.15} direction="left" className="order-1 md:order-2 flex flex-col justify-center">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-4">Philosophy</span>
                        <h2 className="font-serif text-4xl md:text-5xl text-primary mb-8 leading-tight">Design that<br />respects your focus.</h2>
                        <p className="text-text-secondary leading-relaxed font-light mb-6">
                            SLIITNEX abandons the chaotic, fragmented app experiences of the past. We bring commerce, collaboration, and connection under one luxurious, intentional roof.
                        </p>
                        <p className="text-text-secondary leading-relaxed font-light">
                            Every module works in harmony, backed by a unified Trust Score system that ensures the caliber of your interactions remains universally high.
                        </p>
                    </FadeInSection>
                </div>
            </section>

            {/* 3. Featured Modules Section */}
            <section id="modules" className="py-32 px-6 md:px-12 lg:px-24 bg-surface border-y border-divider w-full">
                <div className="mx-auto lg:max-w-[1400px]">
                    <FadeInSection className="flex flex-col md:flex-row justify-between items-end mb-20">
                        <div>
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-4 block">Core Offerings</span>
                            <h2 className="font-serif text-4xl md:text-5xl text-primary">Ecosystem Services</h2>
                        </div>
                        <p className="text-text-secondary max-w-md font-light mt-6 md:mt-0">
                            Select a dedicated module to begin. Each environment is strictly curated for purpose and precision.
                        </p>
                    </FadeInSection>

                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, margin: '-60px 0px' }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16"
                    >
                        {modules.map((mod) => (
                            <motion.div key={mod.id} variants={staggerItem}>
                                <Link
                                    to={mod.path}
                                    className="group block border-b border-divider pb-8 hover:border-primary transition-colors duration-500 cursor-pointer"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <span className="text-xs font-bold text-text-muted">{mod.id}</span>
                                        <span className="text-[10px] font-bold tracking-widest uppercase text-text-secondary border border-divider px-3 py-1 rounded-full group-hover:bg-soft-surface transition-colors">{mod.tag}</span>
                                    </div>
                                    <h3 className="font-serif text-3xl text-primary mb-4 group-hover:text-black transition-colors">{mod.title}</h3>
                                    <div className="flex justify-between items-end">
                                        <p className="text-text-secondary font-light max-w-sm">{mod.description}</p>
                                        <motion.span
                                            className="text-xs font-bold uppercase tracking-widest text-text-muted group-hover:text-primary transition-colors"
                                            whileHover={{ x: 4 }}
                                            transition={{ type: 'spring', stiffness: 400 }}
                                        >
                                            Launch &rarr;
                                        </motion.span>
                                    </div>
                                </Link>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* 4. Mood & Value Section */}
            <section className="py-32 px-6 md:px-12 lg:px-24 bg-primary text-background w-full">
                <div className="mx-auto flex flex-col items-center text-center lg:max-w-[1400px]">
                    <FadeInSection>
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-clay mb-6 block">The Standard</span>
                        <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-background max-w-3xl leading-tight mb-24">
                            Built upon a foundation of absolute trust, privacy, and curated aesthetics.
                        </h2>
                    </FadeInSection>

                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, margin: '-60px 0px' }}
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 w-full text-left"
                    >
                        {features.map((feat, i) => (
                            <motion.div key={i} variants={staggerItem} className="border-t border-clay/30 pt-6">
                                <h4 className="font-sans text-sm font-bold tracking-widest uppercase mb-4 text-sand">{feat.title}</h4>
                                <p className="text-sm font-light text-background/70 leading-relaxed">{feat.desc}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* 5. Visual Feature Grid */}
            <section className="py-32 px-6 md:px-12 lg:px-24 bg-background w-full">
                <div className="mx-auto lg:max-w-[1400px]">
                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, margin: '-60px 0px' }}
                        className="grid grid-cols-1 md:grid-cols-12 gap-8 h-auto md:h-[600px]"
                    >
                        <motion.div variants={staggerItem} className="md:col-span-7 h-[400px] md:h-full relative overflow-hidden group">
                            <img src="/images/dashboard/SLIITNEX_unimart.png" alt="Luxurious reading room" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out" />
                            <div className="absolute inset-0 bg-primary/10 group-hover:bg-transparent transition-colors duration-700"></div>
                            <div className="absolute bottom-8 left-8 bg-surface/90 backdrop-blur-sm p-6 max-w-xs">
                                <h4 className="font-serif text-xl text-primary mb-2">Space to Think</h4>
                                <p className="text-xs text-text-secondary font-light">Eliminating visual noise so you can focus on the tasks that matter.</p>
                            </div>
                        </motion.div>
                        <motion.div variants={staggerItem} className="md:col-span-5 h-[400px] md:h-full relative overflow-hidden group">
                            <img src="/images/dashboard/SLIITNEX_soulsync.png" alt="Soft taupe gradient" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out" />
                            <div className="absolute inset-0 bg-primary/10 group-hover:bg-transparent transition-colors duration-700"></div>
                            <div className="absolute top-8 right-8 text-right flex flex-col items-end">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-text bg-surface px-3 py-1">Editorial</span>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* 6. Footer / CTA */}
            <footer className="bg-soft-surface border-t border-divider pt-32 pb-12 px-6 md:px-12 lg:px-24 w-full">
                <div className="mx-auto flex flex-col items-center text-center lg:max-w-[1400px]">
                    <FadeInSection>
                        <h2 className="font-serif text-6xl md:text-8xl text-primary mb-12">Let's begin.</h2>
                    </FadeInSection>
                    <FadeInSection delay={0.2}>
                        <motion.div whileHover={{ scale: 1.04, y: -4 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 300 }}>
                            <Link
                                to="/soulsync"
                                className="cursor-pointer inline-block px-10 py-5 bg-primary text-background text-sm font-bold uppercase tracking-widest hover:shadow-strong transition-all duration-500 mb-24"
                            >
                                Explore SLIITNEX
                            </Link>
                        </motion.div>
                    </FadeInSection>

                    <div className="w-full border-t border-divider pt-8 flex flex-col md:flex-row justify-between items-center text-xs font-bold uppercase tracking-widest text-text-muted">
                        <div className="mb-4 md:mb-0">
                            &copy; 2026 SLIITNEX Ecosystem
                        </div>
                        <div className="flex gap-8">
                            <Link to="/unimart" className="hover:text-primary transition-colors">Uni-Mart</Link>
                            <Link to="/marketplace" className="hover:text-primary transition-colors">Marketplace</Link>
                            <Link to="/synergy" className="hover:text-primary transition-colors">Synergy</Link>
                            <Link to="/soulsync" className="hover:text-primary transition-colors">Soul-Sync</Link>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Dashboard;
