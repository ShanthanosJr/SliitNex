/**
 * Centralized Reputation Tiers and Logic for SLIITNEX SoulSync
 */

export const REPUTATION_TIERS = [
    { min: 1500, label: 'Elite',    color: '#A855F7', bg: 'bg-[#A855F7]/10', border: 'border-[#A855F7]/30', icon: '✦', glow: 'shadow-[0_0_20px_rgba(168,85,247,0.45)]' },
    { min: 1000, label: 'Diamond',  color: '#00E5FF', bg: 'bg-[#00E5FF]/10', border: 'border-[#00E5FF]/30', icon: '💎', glow: 'shadow-[0_0_15px_rgba(0,229,255,0.35)]' },
    { min: 600,  label: 'Platinum', color: '#E2E8F0', bg: 'bg-[#E2E8F0]/10', border: 'border-[#E2E8F0]/30', icon: '💍', glow: 'shadow-[0_0_10px_rgba(226,232,240,0.2)]' },
    { min: 400,  label: 'Gold',     color: '#FACC15', bg: 'bg-[#FACC15]/10', border: 'border-[#FACC15]/30', icon: '🏆', glow: 'shadow-[0_0_8px_rgba(250,204,21,0.25)]' },
    { min: 200,  label: 'Silver',   color: '#94A3B8', bg: 'bg-[#94A3B8]/10', border: 'border-[#94A3B8]/20', icon: '🛡️', glow: '' },
    { min: 0,    label: 'Bronze',   color: '#CD7F32', bg: 'bg-[#CD7F32]/10', border: 'border-[#CD7F32]/20', icon: '🎖️', glow: '' },
];

/**
 * Calculates the progression towards the next tier.
 * @param {number} score - The user's current trust score.
 * @returns {object} { 
 *   currentTier, 
 *   nextTier, 
 *   progressPercentage, // 0-100 
 *   pointsToNext 
 * }
 */
export const calculateTierProgress = (score = 0) => {
    const currentTierIndex = REPUTATION_TIERS.findIndex(t => score >= t.min);
    const currentTier = REPUTATION_TIERS[currentTierIndex] || REPUTATION_TIERS[REPUTATION_TIERS.length - 1];
    const nextTier = REPUTATION_TIERS[currentTierIndex - 1] || null;

    let progress = 0;
    let pointsToNext = 0;

    if (!nextTier) {
        // Highest tier (Elite) - scale towards 2500 for visual satisfaction
        const target = 2500;
        progress = Math.min(100, ((score - 1500) / (target - 1500)) * 100 + 50);
        if (score >= target) progress = 100;
        pointsToNext = 0;
    } else {
        const range = nextTier.min - currentTier.min;
        const currentProgress = score - currentTier.min;
        progress = (currentProgress / range) * 100;
        pointsToNext = nextTier.min - score;
    }

    return {
        currentTier,
        nextTier,
        progressPercentage: Math.max(5, Math.min(100, progress || 0)),
        pointsToNext
    };
};
