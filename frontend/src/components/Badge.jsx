import React from 'react';

const Badge = ({ score = 0, size = 'md' }) => {
    const getBadgeConfig = (s) => {
        if (s >= 1001) return { label: 'Elite', color: 'text-[#E5E4E2]', bg: 'bg-[#E5E4E2]/10', border: 'border-[#E5E4E2]/20', icon: '✦', glow: 'shadow-[0_0_15px_rgba(229,228,226,0.3)]' };
        if (s >= 751) return { label: 'Diamond', color: 'text-[#B9F2FF]', bg: 'bg-[#B9F2FF]/10', border: 'border-[#B9F2FF]/20', icon: '💎', glow: 'shadow-[0_0_12px_rgba(185,242,255,0.2)]' };
        if (s >= 501) return { label: 'Platinum', color: 'text-[#E5E4E2]', bg: 'bg-[#E5E4E2]/5', border: 'border-[#E5E4E2]/20', icon: '💍', glow: 'shadow-[0_0_10px_rgba(229,228,226,0.1)]' };
        if (s >= 251) return { label: 'Gold', color: 'text-[#FFD700]', bg: 'bg-[#FFD700]/10', border: 'border-[#FFD700]/20', icon: '🏆', glow: '' };
        if (s >= 101) return { label: 'Silver', color: 'text-[#C0C0C0]', bg: 'bg-[#C0C0C0]/10', border: 'border-[#C0C0C0]/20', icon: '🛡️', glow: '' };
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
