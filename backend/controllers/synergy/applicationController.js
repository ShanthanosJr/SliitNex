const SynergyApplication = require('../../models/SynergyApplication');
const SynergyProject = require('../../models/SynergyProject');
const Notification = require('../../models/Notification');
const Contract = require('../../models/Contract');

// @desc  Apply to a project
// @route POST /api/synergy/projects/:projectId/apply
exports.applyToProject = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { role, message } = req.body;
        const project = await SynergyProject.findById(projectId);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        // Guards
        if (project.creator.toString() === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'You cannot apply to your own project' });
        }
        if (project.members.includes(req.user._id)) {
            return res.status(400).json({ success: false, message: 'You are already a member' });
        }
        if (project.members.length >= project.maxMembers) {
            return res.status(400).json({ success: false, message: 'Project team is full' });
        }
        if (project.deadline && new Date() > new Date(project.deadline)) {
            return res.status(400).json({ success: false, message: 'Project deadline has passed' });
        }

        const application = await SynergyApplication.create({
            project: projectId,
            applicant: req.user._id,
            role: role || 'Member',
            message: message || ''
        });

        // Notify project creator
        await Notification.create({
            user: project.creator,
            title: 'New Project Application',
            message: `${req.user.firstName} applied to join "${project.title}" as ${role}`,
            module: 'Project Synergy',
            targetUrl: `/synergy/projects/${project._id}`
        }).catch(err => console.error('Notification error:', err));

        res.status(201).json({ success: true, application });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({ success: false, message: 'You have already applied to this project' });
        }
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Accept application
// @route PATCH /api/synergy/applications/:id/accept
exports.acceptApplication = async (req, res) => {
    try {
        const application = await SynergyApplication.findById(req.params.id).populate('project');
        if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

        const project = application.project;
        if (project.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        if (application.status !== 'pending') {
            return res.status(400).json({ success: false, message: `Application is already ${application.status}` });
        }

        // Update application
        application.status = 'accepted';
        await application.save();

        // Add member to project
        if (!project.members.includes(application.applicant)) {
            project.members.push(application.applicant);
            if (project.members.length >= project.maxMembers) project.isOpen = false;
            await project.save();
        }

        // Create Handshake/Contract
        await Contract.create({
            type: 'project',
            project: project._id,
            owner: project.creator,
            helper: application.applicant,
            title: `Collaboration: ${project.title}`,
            description: `Joined as ${application.role}`
        });

        // Notify applicant
        await Notification.create({
            user: application.applicant,
            title: 'Application Accepted! 🎉',
            message: `Your application for "${project.title}" was accepted! You are now a member.`,
            module: 'Project Synergy',
            targetUrl: `/synergy/projects/${project._id}`
        }).catch(err => console.error('Notification error:', err));

        res.json({ success: true, message: 'Application accepted and member added' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Reject application
// @route PATCH /api/synergy/applications/:id/reject
exports.rejectApplication = async (req, res) => {
    try {
        const application = await SynergyApplication.findById(req.params.id).populate('project');
        if (!application) return res.status(404).json({ success: false, message: 'Application not found' });

        if (application.project.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        application.status = 'rejected';
        await application.save();

        // Notify applicant
        await Notification.create({
            user: application.applicant,
            title: 'Application Update',
            message: `Your application for "${application.project.title}" was not selected.`,
            module: 'Project Synergy',
            targetUrl: `/synergy/projects/${application.project._id}`
        }).catch(err => console.error('Notification error:', err));

        res.json({ success: true, message: 'Application rejected' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Get my submitted applications
// @route GET /api/synergy/applications/my
exports.getMyApplications = async (req, res) => {
    try {
        const applications = await SynergyApplication.find({ applicant: req.user._id })
            .populate({
                path: 'project',
                populate: { path: 'creator', select: 'firstName lastName' }
            })
            .sort({ createdAt: -1 });
        res.json({ success: true, applications });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Get applications for a project (Owner only)
// @route GET /api/synergy/projects/:projectId/applications
exports.getProjectApplications = async (req, res) => {
    try {
        const project = await SynergyProject.findById(req.params.projectId);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        
        if (project.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const applications = await SynergyApplication.find({ project: req.params.projectId })
            .populate('applicant', 'firstName lastName profilePicture year trustScore')
            .sort({ createdAt: -1 });
            
        res.json({ success: true, applications });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
