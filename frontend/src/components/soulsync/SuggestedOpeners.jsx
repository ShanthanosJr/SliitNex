import React from 'react';

const SuggestedOpeners = ({ partner, onSelectOpener }) => {
    if (!partner) return null;

    // Generate suggested openers based on partner's profile
    const generateOpeners = (partner) => {
        const openers = [];
        const { interests = [], hobbies = [], funActivities, vibeTags = [] } = partner;

        // Interest-based openers
        if (interests.length > 0) {
            const interest = interests[0];
            openers.push(`Ask about ${interest.toLowerCase()}`);
            openers.push(`Talk about ${interest.toLowerCase()} projects`);
        }

        // Hobby-based openers
        if (hobbies.length > 0) {
            const hobby = hobbies[0];
            openers.push(`Ask about ${hobby.toLowerCase()}`);
            openers.push(`Share thoughts on ${hobby.toLowerCase()}`);
        }

        // Activity-based openers
        if (funActivities && funActivities.length > 0) {
            const activity = funActivities[0];
            openers.push(`Ask about ${activity.toLowerCase()}`);
        }

        // Vibe-based openers
        if (vibeTags && vibeTags.length > 0) {
            const vibe = vibeTags[0].toLowerCase();
            if (vibe === 'creative') openers.push('Discuss creative ideas');
            if (vibe === 'academic') openers.push('Talk about studies');
            if (vibe === 'outgoing') openers.push('Plan something fun');
        }

        // Default openers if not enough generated
        const defaults = [
            'Share study tips',
            'Talk about campus life',
            'Discuss future goals',
            'Ask about weekend plans'
        ];

        // Fill up to 5 openers
        while (openers.length < 5 && defaults.length > 0) {
            const defaultOpener = defaults.shift();
            if (!openers.includes(defaultOpener)) {
                openers.push(defaultOpener);
            }
        }

        return openers.slice(0, 5);
    };

    const openers = generateOpeners(partner);

    return (
        <div className="px-6 py-4 bg-soft-surface border-t border-divider">
            <div className="flex flex-wrap gap-2">
                {openers.map((opener, index) => (
                    <button
                        key={index}
                        onClick={() => onSelectOpener(opener)}
                        className="px-4 py-2 text-xs border border-divider rounded-full text-text-secondary hover:border-text hover:text-text transition-colors font-light"
                    >
                        {opener}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default SuggestedOpeners;