import React from 'react';
import { motion } from 'framer-motion';

const TrustScoreWidget = ({ score }) => {
    const isHigh = score > 80;
    const isMedium = score > 50;
    const statusText = isHigh ? 'Exceptional standing. Highly verified.' : isMedium ? 'Good standing. Active member.' : 'New or evaluating.';
    
    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="bg-surface border border-divider p-10 md:p-12 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col items-center justify-center text-center h-full"
        >
            <h2 className="font-serif text-3xl text-primary mb-3">Trust Score</h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B89F8B] mb-10 max-w-[200px]">Measure of ecosystem reliability</p>
            
            <div className="relative w-48 h-48 flex items-center justify-center">
                <svg className="absolute w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 36 36">
                    <path className="text-soft-surface" strokeWidth="1.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <motion.path 
                        initial={{ strokeDasharray: "0, 100" }}
                        whileInView={{ strokeDasharray: `${score}, 100` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="text-[#8B9271]" 
                        strokeWidth="1.5" stroke="currentColor" fill="none" 
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                        strokeLinecap="round"
                    />
                </svg>
                <span className="font-serif text-6xl text-primary">{score}</span>
            </div>
            <div className="mt-10 text-sm text-text-secondary font-light italic">
                {statusText}
            </div>
        </motion.div>
    );
};

export default TrustScoreWidget;
