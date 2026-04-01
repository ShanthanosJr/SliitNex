import React from 'react';
import { motion } from 'framer-motion';

const AboutCard = ({ user }) => {
    if (!user) return null;
    
    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-surface border border-divider p-10 md:p-12 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] h-full flex flex-col"
        >
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-6 block">The Narrative</span>
            <h2 className="font-serif text-4xl text-primary mb-8">About Me</h2>
            <p className="text-text-secondary font-light leading-[1.8] mb-10 text-base md:text-lg flex-1">
                {user.bio || 'This user has not authored their story yet. Connect to discover more about their personality and aspirations.'}
            </p>

            {Array.isArray(user.funActivities) && user.funActivities.length > 0 && (
                <div className="pt-8 border-t border-divider/50">
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-4 block">Ideal Hangout Spots</span>
                    <div className="flex flex-wrap gap-2">
                        {user.funActivities.map((activity, idx) => (
                            <span 
                                key={idx} 
                                className="px-3 py-1.5 bg-primary/5 border border-primary/20 text-primary text-[10px] uppercase tracking-widest rounded-full font-medium"
                            >
                                {activity}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default AboutCard;
