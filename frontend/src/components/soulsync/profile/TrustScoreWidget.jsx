import React from 'react';
import { motion } from 'framer-motion';
import { calculateTierProgress } from '../../../utils/reputation';

const TrustScoreWidget = ({ score = 0 }) => {
    const { 
        currentTier: tier, 
        nextTier, 
        progressPercentage: displayProgress, 
        pointsToNext 
    } = calculateTierProgress(score);

    const statusText = score > 1000 
        ? `Exceptional standing as ${tier.label}.` 
        : score > 400 
            ? `Trusted ${tier.label} member of the ecosystem.` 
            : `Growing reputation. Currently ${tier.label}.`;
    
    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="bg-surface border border-divider p-10 md:p-12 rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col items-center justify-center text-center h-full relative overflow-hidden"
        >
            {/* Subtle background glow based on tier color */}
            <div 
                className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                style={{ backgroundColor: tier.color }}
            />

            <h2 className="font-serif text-3xl text-primary mb-3">Trust Score</h2>
            <div className="flex items-center gap-2 mb-10">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B89F8B]">Measure of Ecosystem Reliability</span>
            </div>
            
            <div className="relative w-48 h-48 flex items-center justify-center">
                {/* Background Ring */}
                <svg className="absolute w-full h-full -rotate-90 drop-shadow-sm" viewBox="0 0 36 36">
                    <path 
                        className="text-soft-surface" 
                        strokeWidth="1.2" 
                        stroke="currentColor" 
                        fill="none" 
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                    />
                    {/* Animated Progress Ring */}
                    <motion.path 
                        initial={{ strokeDasharray: "0, 100" }}
                        animate={{ strokeDasharray: `${displayProgress}, 100` }}
                        transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                        style={{ color: tier.color }}
                        strokeWidth="1.8" 
                        stroke="currentColor" 
                        fill="none" 
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                        strokeLinecap="round"
                    />
                </svg>

                {/* Score and Tier Icon */}
                <div className="flex flex-col items-center">
                    <span className="text-sm mb-[-8px]">{tier.icon}</span>
                    <span className="font-serif text-6xl text-primary">{score}</span>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-text-muted mt-1">{tier.label}</span>
                </div>
            </div>

            <div className="mt-10 max-w-[240px]">
                <p className="text-sm text-text-secondary font-light italic mb-2">
                    {statusText}
                </p>
                {nextTier && (
                    <p className="text-[10px] uppercase font-bold tracking-widest text-primary/60">
                        {pointsToNext} points to {nextTier.label}
                    </p>
                )}
            </div>
        </motion.div>
    );
};

export default TrustScoreWidget;


