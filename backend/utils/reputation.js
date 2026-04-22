const Reputation = require('../models/Reputation');

/**
 * Utility to add reputation points and log the reason.
 * Updates the User.reputationScore field via the 'save' post-middleware in Reputation model.
 * 
 * @param {string} userId - Target User ID
 * @param {number} points - Points to add (or subtract)
 * @param {string} reason - Human-readable reason for the change
 * @param {string} module - Origin module (Soul-Sync, Uni-Mart, etc.)
 */
const addReputation = async (userId, points, reason, module = 'General') => {
    try {
        const log = await Reputation.create({
            user: userId,
            pointChange: points,
            reason,
            module
        });
        return log;
    } catch (error) {
        console.error('[ReputationUtil] Error adding reputation:', error);
        return null;
    }
};

module.exports = { addReputation };
