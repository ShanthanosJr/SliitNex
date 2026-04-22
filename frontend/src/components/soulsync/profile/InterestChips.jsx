import React from 'react';
import { motion } from 'framer-motion';

const InterestChips = ({ interests, title, subtitle }) => (
    <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="bg-surface border border-divider p-10 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] h-full"
    >
        <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#B89F8B] mb-4 block">{subtitle}</span>
        <h2 className="font-serif text-3xl text-primary mb-8">{title}</h2>
        
        <div className="flex flex-wrap gap-3">
            {interests && interests.length > 0 ? interests.map((item, idx) => (
                <span key={idx} className="text-[11px] uppercase tracking-widest px-5 py-2.5 border border-divider text-text-secondary rounded-full bg-soft-surface shadow-sm font-bold hover:border-[#D6C4B2] hover:text-text transition-colors">
                    {item}
                </span>
            )) : (
                <span className="text-sm text-text-muted font-light italic">None listed.</span>
            )}
        </div>
    </motion.div>
);

export default InterestChips;
