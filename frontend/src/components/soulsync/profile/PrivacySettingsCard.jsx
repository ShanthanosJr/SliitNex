import React from 'react';
import { motion } from 'framer-motion';

const PrivacySettingsCard = ({ user, onToggleIncognito }) => {
    if (!user) return null;
    
    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-soft-surface border border-divider p-10 md:p-12 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] h-full flex flex-col justify-between"
        >
            <div>
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-6 block">Security & Visibility</span>
                <h2 className="font-serif text-4xl text-primary mb-6">Privacy Controls</h2>
                <p className="text-base text-text-secondary font-light leading-relaxed mb-10">
                    Control your digital footprint. Activating Incognito Mode masks your name, identity, and profile picture from the discovery feed, replacing them with a custom alias and avatar.
                </p>
            </div>

            <div className="flex items-center justify-between p-6 bg-background border border-divider shadow-sm rounded-2xl hover:border-[#D6C4B2] transition-colors group cursor-pointer" onClick={onToggleIncognito}>
                <div>
                    <span className="block text-base font-serif text-primary mb-2">Incognito Mode</span>
                    <span className="text-sm text-text-secondary font-light">
                        {user.isIncognito ? 'Currently acting anonymously.' : 'Profile is publicly visible.'}
                    </span>
                </div>
                <div 
                    className={`w-16 h-8 rounded-full flex items-center p-1 transition-colors duration-500 ease-in-out ${user.isIncognito ? 'bg-[#4A342C]' : 'bg-divider'}`}
                >
                    <motion.div 
                        layout 
                        className="w-6 h-6 bg-surface rounded-full shadow-md"
                        animate={{ x: user.isIncognito ? 32 : 0 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                </div>
            </div>
        </motion.div>
    );
};

export default PrivacySettingsCard;
