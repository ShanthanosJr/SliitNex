import React from 'react';

/**
 * Badge — displays a tier badge based on the user's trustScore.
 *
 * Tier thresholds:
 *  0   – 199  →  Bronze
 *  200 – 399  →  Silver
 *  400 – 599  →  Gold
 *  600 – 999  →  Platinum
 *  1000 – 1499 →  Diamond
 *  1500+       →  Elite
 */
const TIERS = [
    { min: 1500, label: 'Elite',    color: 'text-[#A855F7]', bg: 'bg-[#A855F7]/10', border: 'border-[#A855F7]/30', icon: '✦',  glow: 'shadow-[0_0_20px_rgba(168,85,247,0.45)]' },
    { min: 1000, label: 'Diamond',  color: 'text-[#00E5FF]', bg: 'bg-[#00E5FF]/10', border: 'border-[#00E5FF]/30', icon: '💎', glow: 'shadow-[0_0_15px_rgba(0,229,255,0.35)]' },
    { min: 600,  label: 'Platinum', color: 'text-[#E2E8F0]', bg: 'bg-[#E2E8F0]/10', border: 'border-[#E2E8F0]/30', icon: '💍', glow: 'shadow-[0_0_10px_rgba(226,232,240,0.2)]' },
    { min: 400,  label: 'Gold',     color: 'text-[#FACC15]', bg: 'bg-[#FACC15]/10', border: 'border-[#FACC15]/30', icon: '🏆', glow: 'shadow-[0_0_8px_rgba(250,204,21,0.25)]' },
    { min: 200,  label: 'Silver',   color: 'text-[#94A3B8]', bg: 'bg-[#94A3B8]/10', border: 'border-[#94A3B8]/20', icon: '🛡️', glow: '' },
    { min: 0,    label: 'Bronze',   color: 'text-[#CD7F32]', bg: 'bg-[#CD7F32]/10', border: 'border-[#CD7F32]/20', icon: '🎖️', glow: '' },
];

const Badge = ({ score = 0, size = 'md' }) => {
    const config = TIERS.find(t => score >= t.min) || TIERS[TIERS.length - 1];

    const sizeClasses = {
        xs: 'px-1.5 py-0.5 text-[8px] gap-0.5',
        sm: 'px-2 py-0.5 text-[9px] gap-1',
        md: 'px-3 py-1 text-[11px] gap-1.5',
        lg: 'px-4 py-1.5 text-[13px] gap-2',
    };

    return (
        <div
            className={`inline-flex items-center rounded-full border backdrop-blur-sm font-bold uppercase tracking-widest transition-all duration-500 ${config.bg} ${config.border} ${config.color} ${config.glow} ${sizeClasses[size] || sizeClasses.md}`}
            title={`${config.label} tier — ${score} trust points`}
        >
            <span className="text-[1.2em]">{config.icon}</span>
            <span>{config.label}</span>
        </div>
    );
};

export default Badge;
