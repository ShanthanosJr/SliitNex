const Collaborator = require('../../models/Collaborator');

// @desc  Get all collaborator profiles (with optional search/filter)
// @route GET /api/synergy/collaborators
exports.getCollaborators = async (req, res) => {
    try {
        const { search, skill, availability } = req.query;
        const filter = {};
        if (availability) filter.availability = availability;
        if (skill) filter.skills = { $in: [skill] };

        let query = Collaborator.find(filter).populate('user', 'firstName lastName profilePicture email year semester');

        const collaborators = await query.sort({ rating: -1 });

        // Apply search on populated fields manually if needed
        let results = collaborators;
        if (search) {
            const term = search.toLowerCase();
            results = collaborators.filter(c => {
                const name = `${c.user?.firstName || ''} ${c.user?.lastName || ''}`.toLowerCase();
                const skillsText = (c.skills || []).join(' ').toLowerCase();
                return name.includes(term) || skillsText.includes(term);
            });
        }

        res.json({ success: true, collaborators: results });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Get my collaborator profile
// @route GET /api/synergy/collaborators/me
exports.getMyProfile = async (req, res) => {
    try {
        let profile = await Collaborator.findOne({ user: req.user._id });
        if (!profile) {
            // Auto-create a blank profile on first request
            profile = await Collaborator.create({ user: req.user._id });
        }
        res.json({ success: true, profile });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Upsert my collaborator profile
// @route PUT /api/synergy/collaborators/me
exports.upsertMyProfile = async (req, res) => {
    try {
        const { skills, bio, portfolioUrl, githubUrl, availability, hourlyRate } = req.body;
        const update = {};
        if (skills !== undefined) update.skills = skills;
        if (bio !== undefined) update.bio = bio;
        if (portfolioUrl !== undefined) update.portfolioUrl = portfolioUrl;
        if (githubUrl !== undefined) update.githubUrl = githubUrl;
        if (availability !== undefined) update.availability = availability;
        if (hourlyRate !== undefined) update.hourlyRate = hourlyRate;

        const profile = await Collaborator.findOneAndUpdate(
            { user: req.user._id },
            { $set: update },
            { new: true, upsert: true }
        );

        res.json({ success: true, profile });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
