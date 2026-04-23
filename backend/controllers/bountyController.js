//test change
const Bounty = require('../models/Bounty');
const Notification = require('../models/Notification');
const { getUserFromRequest } = require('../config/testUser');

// Create bounty
const createBounty = async (req, res) => {
    try {
        const { title, description, requiredSkills, budget, deadline, difficulty, rewardPoints, contactInfo } = req.body;
        const user = getUserFromRequest(req);

        const bounty = await Bounty.create({
            poster: user.id,
            posterName: user.name,
            title,
            description,
            requiredSkills: requiredSkills || [],
            budget,
            deadline: deadline ? new Date(deadline) : null,
            difficulty: difficulty || 'Intermediate',
            rewardPoints: rewardPoints || 0,
            contactInfo: contactInfo || {}
        });

        res.status(201).json({ success: true, data: bounty });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// Get all bounties
const getBounties = async (req, res) => {
    try {
        let query = {};

        // Filter by status (use 'all' to get all bounties regardless of status)
        if (req.query.status && req.query.status !== 'all') {
            query.status = req.query.status;
        }
        // If no status filter, don't filter by status (show all)

        // Filter by skills
        if (req.query.skills) {
            const skillsArray = req.query.skills.split(',');
            query.requiredSkills = { $in: skillsArray };
        }

        // Filter by difficulty
        if (req.query.difficulty) {
            query.difficulty = req.query.difficulty;
        }

        const bounties = await Bounty.find(query)
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: bounties.length, data: bounties });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get single bounty
const getBountyById = async (req, res) => {
    try {
        const bounty = await Bounty.findById(req.params.id);

        if (!bounty) {
            return res.status(404).json({ success: false, message: 'Bounty not found' });
        }

        res.status(200).json({ success: true, data: bounty });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update bounty
const updateBounty = async (req, res) => {
    try {
        const { title, description, requiredSkills, budget, deadline, difficulty, rewardPoints, contactInfo, status } = req.body;
        const user = getUserFromRequest(req);

        const bounty = await Bounty.findById(req.params.id);

        if (!bounty) {
            return res.status(404).json({ success: false, message: 'Bounty not found' });
        }

        if (bounty.poster.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the bounty owner can update this bounty' });
        }

        // Update fields
        if (title) bounty.title = title;
        if (description) bounty.description = description;
        if (requiredSkills) bounty.requiredSkills = requiredSkills;
        if (budget) bounty.budget = budget;
        if (deadline) bounty.deadline = new Date(deadline);
        if (difficulty) bounty.difficulty = difficulty;
        if (rewardPoints !== undefined) bounty.rewardPoints = rewardPoints;
        if (contactInfo) bounty.contactInfo = contactInfo;
        if (status) bounty.status = status;

        await bounty.save();

        res.status(200).json({ success: true, data: bounty });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete bounty
const deleteBounty = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const bounty = await Bounty.findById(req.params.id);

        if (!bounty) {
            return res.status(404).json({ success: false, message: 'Bounty not found' });
        }

        if (bounty.poster.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the bounty owner can delete this bounty' });
        }

        await Bounty.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: 'Bounty deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Express interest in bounty (increment applicants, notify poster)
const expressInterest = async (req, res) => {
    try {
        const user = getUserFromRequest(req);

        const bounty = await Bounty.findById(req.params.id);

        if (!bounty) {
            return res.status(404).json({ success: false, message: 'Bounty not found' });
        }

        // Increment applicants
        bounty.applicants = (bounty.applicants || 0) + 1;
        await bounty.save();

        // Create notification for bounty poster
        await Notification.create({
            user: bounty.poster,
            title: 'Interest in Your Bounty',
            message: `${user.name} is interested in your bounty: "${bounty.title}"`,
            module: 'Project Synergy',
            type: 'bounty_interest',
            relatedBounty: bounty._id,
            senderName: user.name
        });

        res.status(200).json({ success: true, message: 'Interest expressed successfully', data: bounty });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Accept/Assign bounty to user
const assignBounty = async (req, res) => {
    try {
        const { assignedToId, assignedToName } = req.body;
        const user = getUserFromRequest(req);

        const bounty = await Bounty.findById(req.params.id);

        if (!bounty) {
            return res.status(404).json({ success: false, message: 'Bounty not found' });
        }

        bounty.assignedTo = assignedToId || user.id;
        bounty.status = 'in-progress';
        await bounty.save();

        // Notify the assigned user
        await Notification.create({
            user: assignedToId || user.id,
            title: 'Bounty Assigned',
            message: `You have been assigned to the bounty: "${bounty.title}"`,
            module: 'Project Synergy',
            type: 'general',
            relatedBounty: bounty._id,
            senderName: bounty.posterName
        });

        res.status(200).json({ success: true, data: bounty });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Complete bounty
const completeBounty = async (req, res) => {
    try {
        const bounty = await Bounty.findById(req.params.id);

        if (!bounty) {
            return res.status(404).json({ success: false, message: 'Bounty not found' });
        }

        bounty.status = 'completed';
        await bounty.save();

        res.status(200).json({ success: true, data: bounty });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get bounties posted by user
const getMyBounties = async (req, res) => {
    try {
        const user = getUserFromRequest(req);

        const bounties = await Bounty.find({ poster: user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: bounties.length, data: bounties });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createBounty,
    getBounties,
    getBountyById,
    updateBounty,
    deleteBounty,
    expressInterest,
    assignBounty,
    completeBounty,
    getMyBounties
};
