import React from 'react';
import { motion } from 'framer-motion';

const ProfileHero = ({ user }) => {
    if (!user) return null;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="w-full bg-surface border border-divider shadow-[0_2px_10px_rgba(0,0,0,0.02)] rounded-3xl overflow-hidden mb-12 flex flex-col md:flex-row relative"
        >
            <div className="w-full md:w-5/12 h-80 md:h-auto bg-soft-surface relative flex items-center justify-center border-r border-divider">
                {user.profilePicture ? (
                    <img src={user.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                    <div className="text-8xl">{user.isIncognito ? (user.incognitoAvatar || '✨') : (user.firstName?.[0] || '✨')}</div>
                )}
                {user.isIncognito && (
                    <div className="absolute top-4 left-4 bg-background/90 text-text font-bold text-[10px] uppercase tracking-widest px-3 py-1 rounded shadow-sm">
                        Incognito Active
                    </div>
                )}
            </div>
            
            <div className="w-full md:w-7/12 p-8 md:p-16 flex flex-col justify-center bg-surface">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-text-muted mb-3 block">
                            {user.isIncognito ? 'Incognito Mode' : 'Verified Identity'}
                        </span>
                        <h1 className="font-serif text-5xl md:text-6xl text-primary leading-tight mb-4">
                            {user.isIncognito ? user.incognitoAlias || 'Anonymous Student' : `${user.firstName} ${user.lastName}`}
                        </h1>
                        <p className="text-text-secondary font-light text-xs uppercase tracking-widest border-b border-divider pb-2 inline-block">
                            {user.year ? `Year ${user.year} • Sem ${user.semester}` : 'Alumni'} | {user.relationshipGoals || 'Networking'}
                        </p>
                    </div>
                </div>

                <p className="text-lg font-serif italic text-text-secondary leading-relaxed mb-10 max-w-xl">
                    "{user.bio || 'Silence speaks volumes. Discover more through connection.'}"
                </p>

                <div className="flex flex-wrap gap-12 mt-auto">
                    <div className="flex flex-col">
                        <span className="text-3xl font-serif text-primary">{user.trustScore || 50}</span>
                        <span className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#B89F8B] mt-1">Trust Score</span>
                    </div>
                    <div className="w-px h-auto bg-divider hidden md:block"></div>
                    <div className="flex flex-col">
                        <span className="text-3xl font-serif text-primary">{(user.connections || []).length}</span>
                        <span className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#B89F8B] mt-1">Connections</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default ProfileHero;
