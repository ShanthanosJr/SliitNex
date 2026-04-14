import React from 'react';

const Badge = ({ score = 0, size = 'md' }) => {
    const getBadgeConfig = (s) => {
        if (s >= 2501) return { label: 'Elite', color: 'text-[#A855F7]', bg: 'bg-[#A855F7]/10', border: 'border-[#A855F7]/30', icon: '✦', glow: 'shadow-[0_0_20px_rgba(168,85,247,0.4)]' };
        if (s >= 1501) return { label: 'Diamond', color: 'text-[#00E5FF]', bg: 'bg-[#00E5FF]/10', border: 'border-[#00E5FF]/30', icon: '💎', glow: 'shadow-[0_0_15px_rgba(0,229,255,0.3)]' };
        if (s >= 1001) return { label: 'Platinum', color: 'text-[#E2E8F0]', bg: 'bg-[#E2E8F0]/10', border: 'border-[#E2E8F0]/30', icon: '💍', glow: 'shadow-[0_0_10px_rgba(226,232,240,0.2)]' };
        if (s >= 501) return { label: 'Gold', color: 'text-[#FACC15]', bg: 'bg-[#FACC15]/10', border: 'border-[#FACC15]/30', icon: '🏆', glow: 'shadow-[0_0_8px_rgba(250,204,21,0.2)]' };
        if (s >= 201) return { label: 'Silver', color: 'text-[#94A3B8]', bg: 'bg-[#94A3B8]/10', border: 'border-[#94A3B8]/20', icon: '🛡️', glow: '' };
        return { label: 'Bronze', color: 'text-[#CD7F32]', bg: 'bg-[#CD7F32]/10', border: 'border-[#CD7F32]/20', icon: '🎖️', glow: '' };
    };

    const config = getBadgeConfig(score);

    const sizeClasses = {
        sm: 'px-2 py-0.5 text-[9px] gap-1',
        md: 'px-3 py-1 text-[11px] gap-1.5',
        lg: 'px-4 py-1.5 text-[13px] gap-2',
    };

    return (
        <div className={`inline-flex items-center rounded-full border backdrop-blur-sm font-bold uppercase tracking-widest transition-all duration-500 ${config.bg} ${config.border} ${config.color} ${config.glow} ${sizeClasses[size]}`}>
            <span className="text-[1.25em]">{config.icon}</span>
            <span>{config.label}</span>
        </div>
    );
};

export default Badge;
