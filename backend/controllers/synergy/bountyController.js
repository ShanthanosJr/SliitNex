const Bounty = require('../../models/Bounty');
const BountyApplication = require('../../models/BountyApplication');
const Notification = require('../../models/Notification');
const Contract = require('../../models/Contract');

// @desc  Get all open bounties
// @route GET /api/synergy/bounties
exports.getBounties = async (req, res) => {
    try {
        const { search, skill, status } = req.query;
        const filter = {};
        if (status) filter.status = status;
        else filter.status = 'open';
        
        if (skill) filter.requiredSkills = { $in: [skill] };
        if (search) filter.title = { $regex: search, $options: 'i' };

        const bounties = await Bounty.find(filter)
            .populate('poster', 'firstName lastName profilePicture')
            .populate('assignedTo', 'firstName lastName')
            .sort({ createdAt: -1 });

        res.json({ success: true, bounties });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Get bounties I posted
// @route GET /api/synergy/bounties/my-created
exports.getMyCreatedBounties = async (req, res) => {
    try {
        const bounties = await Bounty.find({ poster: req.user._id })
            .populate('assignedTo', 'firstName lastName')
            .sort({ createdAt: -1 });
        res.json({ success: true, bounties });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Get bounties assigned to me
// @route GET /api/synergy/bounties/my-assigned
exports.getMyAssignedBounties = async (req, res) => {
    try {
        const bounties = await Bounty.find({ assignedTo: req.user._id })
            .populate('poster', 'firstName lastName profilePicture')
            .sort({ createdAt: -1 });
        res.json({ success: true, bounties });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Apply to a bounty
// @route POST /api/synergy/bounties/:id/apply
exports.applyToBounty = async (req, res) => {
    try {
        const bounty = await Bounty.findById(req.params.id);
        if (!bounty) return res.status(404).json({ success: false, message: 'Bounty not found' });
        
        if (bounty.poster.toString() === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'You cannot apply to your own bounty' });
        }
        if (bounty.status !== 'open') {
            return res.status(400).json({ success: false, message: 'Bounty is no longer open' });
        }

        const application = await BountyApplication.create({
            bounty: req.params.id,
            applicant: req.user._id,
            message: req.body.message || ''
        });

        // Notify poster
        await Notification.create({
            user: bounty.poster,
            title: 'New Bounty Interest',
            message: `${req.user.firstName} is interested in your bounty: "${bounty.title}"`,
            module: 'Project Synergy',
            targetUrl: `/synergy/bounties/${bounty._id}`
        }).catch(err => console.error(err));

        res.status(201).json({ success: true, application });
    } catch (err) {
        if (err.code === 11000) return res.status(400).json({ success: false, message: 'Already applied' });
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Accept bounty application (Assign)
// @route PATCH /api/synergy/bounties/applications/:id/accept
exports.acceptBountyApplication = async (req, res) => {
    try {
        const application = await BountyApplication.findById(req.params.id).populate('bounty');
        if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

        const bounty = application.bounty;
        if (bounty.poster.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        application.status = 'accepted';
        await application.save();

        // Assign bounty
        bounty.assignedTo = application.applicant;
        bounty.status = 'in-progress';
        await bounty.save();

        // Create Contract
        await Contract.create({
            type: 'bounty',
            bounty: bounty._id,
            owner: bounty.poster,
            helper: application.applicant,
            title: `Bounty: ${bounty.title}`,
            description: `Assigned to help with: ${bounty.title}`
        });

        // Notify helper
        await Notification.create({
            user: application.applicant,
            title: 'Bounty Assigned! 💰',
            message: `You have been assigned to the bounty: "${bounty.title}"`,
            module: 'Project Synergy',
            targetUrl: `/synergy/bounties/${bounty._id}`
        }).catch(err => console.error(err));

        res.json({ success: true, message: 'Bounty assigned successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Complete a bounty
// @route PATCH /api/synergy/bounties/:id/complete
exports.completeBounty = async (req, res) => {
    try {
        const bounty = await Bounty.findById(req.params.id);
        if (!bounty) return res.status(404).json({ success: false, message: 'Bounty not found' });
        
        if (bounty.poster.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the poster can mark as complete' });
        }

        bounty.status = 'completed';
        await bounty.save();

        // Update contract
        const contract = await Contract.findOne({ bounty: bounty._id, status: 'active' });
        if (contract) {
            contract.status = 'completed';
            contract.completedAt = Date.now();
            await contract.save();
        }

        // Notify helper
        if (bounty.assignedTo) {
            await Notification.create({
                user: bounty.assignedTo,
                title: 'Bounty Completed! ✅',
                message: `The bounty "${bounty.title}" has been marked as completed. Thank you!`,
                module: 'Project Synergy',
                targetUrl: `/synergy/contracts-history`
            }).catch(err => console.error(err));
        }

        res.json({ success: true, message: 'Bounty completed' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Get bounty details and applications (if poster)
// @route GET /api/synergy/bounties/:id
exports.getBounty = async (req, res) => {
    try {
        const bounty = await Bounty.findById(req.params.id)
            .populate('poster', 'firstName lastName profilePicture email')
            .populate('assignedTo', 'firstName lastName profilePicture');

        if (!bounty) return res.status(404).json({ success: false, message: 'Bounty not found' });

        let applications = [];
        if (bounty.poster._id.toString() === req.user._id.toString()) {
            applications = await BountyApplication.find({ bounty: bounty._id })
                .populate('applicant', 'firstName lastName profilePicture trustScore year');
        }

        res.json({ success: true, bounty, applications });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// CRUD
exports.createBounty = async (req, res) => {
    try {
        const bounty = await Bounty.create({
            ...req.body,
            poster: req.user._id
        });
        res.status(201).json({ success: true, bounty });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteBounty = async (req, res) => {
    try {
        const bounty = await Bounty.findById(req.params.id);
        if (bounty.poster.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
        await bounty.deleteOne();
        res.json({ success: true, message: 'Bounty deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
