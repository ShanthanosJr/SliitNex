// The theme generator takes interests/personality text and outputs a basic theme configuration
// In a full implementation, this could use OpenAI API. For this foundation, we simulate based on keywords.

const generateDynamicTheme = (interests) => {
    // interests is an array of strings e.g. ["Gaming", "Coding", "Nature"]
    const text = interests.join(' ').toLowerCase();

    let mode = 'dark';
    let primaryColor = '#3b82f6'; // default blue

    if (text.includes('gaming') || text.includes('cyber') || text.includes('hacker')) {
        mode = 'cyberpunk';
        primaryColor = '#00ff00'; // Neon green
    } else if (text.includes('nature') || text.includes('hiking') || text.includes('environment')) {
        mode = 'nature';
        primaryColor = '#10b981'; // Emerald
    } else if (text.includes('minimal') || text.includes('clean') || text.includes('design')) {
        mode = 'minimalist';
        primaryColor = '#64748b'; // Slate
    } else if (text.includes('coding') || text.includes('tech')) {
        mode = 'dark';
        primaryColor = '#8b5cf6'; // Violet
    }

    return { mode, primaryColor };
};

const themeGenMiddleware = (req, res, next) => {
    if (req.body.interests && Array.isArray(req.body.interests)) {
        req.body.themePrefs = generateDynamicTheme(req.body.interests);
    }
    next();
};

module.exports = { generateDynamicTheme, themeGenMiddleware };
