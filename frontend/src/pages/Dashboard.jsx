import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const Dashboard = () => {
    const { user } = useSelector((state) => state.auth);

    const modules = [
        { id: '01', title: 'Uni-Mart', path: '/unimart', description: 'Curated campus inventory & high-priority asset provisioning.', tag: 'Commerce' },
        { id: '02', title: 'Marketplace', path: '/marketplace', description: 'Acquire and distribute within a high-trust verification system.', tag: 'Exchange' },
        { id: '03', title: 'Project Synergy', path: '/synergy', description: 'Align with top-tier talent for precise technical execution.', tag: 'Collaboration' },
        { id: '04', title: 'Soul-Sync', path: '/soulsync', description: 'Meaningful, incognito networking defined by shared aesthetics.', tag: 'Connection' },
    ];

    return (
        <div className="theme-soulsync bg-background text-text font-sans w-full overflow-x-hidden">
            
            {/* 1. Hero Section */}
            <section className="min-h-[85vh] flex items-center pt-12 pb-24 px-6 md:px-12 lg:px-24 mx-auto w-full lg:max-w-[1400px]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center w-full">
                    <div className="lg:col-span-5 flex flex-col items-start animate-fade-in" style={{ animationDelay: '100ms' }}>
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-6">The Campus Ecosystem</span>
                        <h1 className="font-serif text-6xl md:text-7xl lg:text-8xl font-normal text-primary leading-[1.1] mb-8">
                            Refined.<br/>Unified.<br/>Yours.
                        </h1>
                        <p className="text-text-secondary font-light text-lg mb-12 max-w-sm leading-relaxed">
                            Welcome, {user?.firstName}. Experience a curated, continuous environment designed to elevate your daily campus interactions from transactions into meaningful connections.
                        </p>
                        <div className="flex flex-wrap gap-6">
                            <a href="#modules" className="px-8 py-4 bg-primary text-background text-xs font-bold uppercase tracking-widest hover:bg-text transition-colors duration-500 hover:shadow-strong">
                                Explore Services
                            </a>
                            <Link to="/soulsync" className="px-8 py-4 border border-divider text-text text-xs font-bold uppercase tracking-widest hover:border-text transition-colors duration-500">
                                Enter Soul-Sync
                            </Link>
                        </div>
                    </div>
                    <div className="lg:col-span-7 relative h-[600px] w-full animate-fade-in" style={{ animationDelay: '300ms' }}>
                        <div className="absolute inset-0 bg-surface shadow-soft rounded-[2px] overflow-hidden">
                            <img src="/images/dashboard/hero.png" alt="Minimalist warm interior" className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity duration-1000" />
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Ecosystem Story Section */}
            <section className="py-32 px-6 md:px-12 lg:px-24 bg-soft-surface w-full">
                <div className="mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center lg:max-w-[1400px]">
                    <div className="order-2 md:order-1 relative h-[500px]">
                        <img src="/images/dashboard/collage_1.png" alt="Abstract texture" className="w-[85%] h-[90%] object-cover shadow-strong absolute bottom-0 left-0" />
                        <div className="absolute top-0 right-0 w-[60%] h-[70%] bg-surface border border-divider shadow-soft flex items-center justify-center p-8">
                            <p className="font-serif italic text-2xl text-primary text-center">"A quiet space amidst the noise."</p>
                        </div>
                    </div>
                    <div className="order-1 md:order-2 flex flex-col justify-center">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-4">Philosophy</span>
                        <h2 className="font-serif text-4xl md:text-5xl text-primary mb-8 leading-tight">Design that<br/>respects your focus.</h2>
                        <p className="text-text-secondary leading-relaxed font-light mb-6">
                            SLIITNEX abandons the chaotic, fragmented app experiences of the past. We bring commerce, collaboration, and connection under one luxurious, intentional roof.
                        </p>
                        <p className="text-text-secondary leading-relaxed font-light">
                            Every module works in harmony, backed by a unified Trust Score system that ensures the caliber of your interactions remains universally high.
                        </p>
                    </div>
                </div>
            </section>

            {/* 3. Featured Modules Section (Services) */}
            <section id="modules" className="py-32 px-6 md:px-12 lg:px-24 bg-surface border-y border-divider w-full">
                <div className="mx-auto lg:max-w-[1400px]">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-20">
                        <div>
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-4 block">Core Offerings</span>
                            <h2 className="font-serif text-4xl md:text-5xl text-primary">Ecosystem Services</h2>
                        </div>
                        <p className="text-text-secondary max-w-md font-light mt-6 md:mt-0">
                            Select a dedicated module to begin. Each environment is strictly curated for purpose and precision.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
                        {modules.map((mod) => (
                            <Link key={mod.id} to={mod.path} className="group block border-b border-divider pb-8 hover:border-primary transition-colors duration-500">
                                <div className="flex justify-between items-start mb-6">
                                    <span className="text-xs font-bold text-text-muted">{mod.id}</span>
                                    <span className="text-[10px] font-bold tracking-widest uppercase text-text-secondary border border-divider px-3 py-1 rounded-full group-hover:bg-soft-surface transition-colors">{mod.tag}</span>
                                </div>
                                <h3 className="font-serif text-3xl text-primary mb-4 group-hover:text-black transition-colors">{mod.title}</h3>
                                <div className="flex justify-between items-end">
                                    <p className="text-text-secondary font-light max-w-sm">{mod.description}</p>
                                    <span className="text-xs font-bold uppercase tracking-widest text-text-muted group-hover:text-primary transition-colors">Launch &rarr;</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* 4. Mood & Value Section */}
            <section className="py-32 px-6 md:px-12 lg:px-24 bg-primary text-background w-full">
                <div className="mx-auto flex flex-col items-center text-center lg:max-w-[1400px]">
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-clay mb-6">The Standard</span>
                    <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-background max-w-3xl leading-tight mb-24">
                        Built upon a foundation of absolute trust, privacy, and curated aesthetics.
                    </h2>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 w-full text-left">
                        {[
                            { title: 'Personalization', desc: 'Interfaces that adapt to your rhythm.' },
                            { title: 'Verified Trust', desc: 'Secure ecosystem backed by global scoring.' },
                            { title: 'Incognito Social', desc: 'Connect on ideas before identities.' },
                            { title: 'Seamless Utility', desc: 'One account for everything you need.' }
                        ].map((feat, i) => (
                            <div key={i} className="border-t border-clay/30 pt-6">
                                <h4 className="font-sans text-sm font-bold tracking-widest uppercase mb-4 text-sand">{feat.title}</h4>
                                <p className="text-sm font-light text-background/70 leading-relaxed">{feat.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. Visual Feature Grid */}
            <section className="py-32 px-6 md:px-12 lg:px-24 bg-background w-full">
                <div className="mx-auto lg:max-w-[1400px]">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 h-auto md:h-[600px]">
                        <div className="md:col-span-7 h-[400px] md:h-full relative overflow-hidden group">
                            <img src="/images/dashboard/feature_room.png" alt="Luxurious reading room" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out" />
                            <div className="absolute inset-0 bg-primary/10 group-hover:bg-transparent transition-colors duration-700"></div>
                            <div className="absolute bottom-8 left-8 bg-surface/90 backdrop-blur-sm p-6 max-w-xs">
                                <h4 className="font-serif text-xl text-primary mb-2">Space to Think</h4>
                                <p className="text-xs text-text-secondary font-light">Eliminating visual noise so you can focus on the tasks that matter.</p>
                            </div>
                        </div>
                        <div className="md:col-span-5 h-[400px] md:h-full relative overflow-hidden group">
                            <img src="/images/dashboard/feature_abstract.png" alt="Soft taupe gradient" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out" />
                            <div className="absolute inset-0 bg-primary/10 group-hover:bg-transparent transition-colors duration-700"></div>
                            <div className="absolute top-8 right-8 text-right flex flex-col items-end">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-text bg-surface px-3 py-1">Editorial</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 6. Footer / CTA */}
            <footer className="bg-soft-surface border-t border-divider pt-32 pb-12 px-6 md:px-12 lg:px-24 w-full">
                <div className="mx-auto flex flex-col items-center text-center lg:max-w-[1400px]">
                    <h2 className="font-serif text-6xl md:text-8xl text-primary mb-12">Let's begin.</h2>
                    <Link to="/soulsync" className="px-10 py-5 bg-primary text-background text-sm font-bold uppercase tracking-widest hover:shadow-strong transition-all duration-500 hover:-translate-y-1 mb-24">
                        Explore Soul-Sync
                    </Link>
                    
                    <div className="w-full border-t border-divider pt-8 flex flex-col md:flex-row justify-between items-center text-xs font-bold uppercase tracking-widest text-text-muted">
                        <div className="mb-4 md:mb-0">
                            &copy; 2026 SLIITNEX Ecosystem
                        </div>
                        <div className="flex gap-8">
                            <Link to="/unimart" className="hover:text-primary transition-colors">Uni-Mart</Link>
                            <Link to="/marketplace" className="hover:text-primary transition-colors">Marketplace</Link>
                            <Link to="/synergy" className="hover:text-primary transition-colors">Synergy</Link>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Dashboard;
