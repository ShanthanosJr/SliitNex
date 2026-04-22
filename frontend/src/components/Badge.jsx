import React from 'react';
import { REPUTATION_TIERS } from '../utils/reputation';

/**
 * Badge — displays a tier badge based on the user's trustScore.
 */
const Badge = ({ score = 0, size = 'md' }) => {
    const config = REPUTATION_TIERS.find(t => score >= t.min) || REPUTATION_TIERS[REPUTATION_TIERS.length - 1];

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

