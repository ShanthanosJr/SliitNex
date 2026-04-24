const Application = require('../models/Application');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const { getUserFromRequest } = require('../config/testUser');

// Apply to project
const applyToProject = async (req, res) => {
    try {
        const { message, skills } = req.body;
        const projectId = req.params.projectId;
        const user = getUserFromRequest(req);

        // Check if project exists
        const project = await Project.findById(projectId);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        // Check if user is the project creator
        if (project.creator.toString() === user.id.toString()) {
            return res.status(400).json({ success: false, message: 'You cannot apply to your own project' });
        }

        // Check if already applied
        const existingApplication = await Application.findOne({
            project: projectId,
            applicant: user.id
        });

        if (existingApplication) {
            if (existingApplication.status === 'pending') {
                return res.status(400).json({ success: false, message: 'You have already applied to this project' });
            }

            if (existingApplication.status === 'accepted') {
                return res.status(400).json({ success: false, message: 'Your application is already accepted for this project' });
            }

            // If previously rejected, allow re-application by re-opening the same record.
            existingApplication.status = 'pending';
            existingApplication.message = message || '';
            existingApplication.skills = skills || [];
            existingApplication.applicantName = user.name;
            existingApplication.applicantEmail = user.email;
            await existingApplication.save();

            await Notification.create({
                user: project.creator,
                title: 'New Project Application',
                message: `${user.name} has applied to join your project: "${project.title}"`,
                module: 'Project Synergy',
                type: 'project_application',
                relatedProject: projectId,
                relatedApplication: existingApplication._id,
                senderName: user.name
            });

            return res.status(201).json({ success: true, data: existingApplication });
        }

        // Check if already a member
        if (project.members.includes(user.id)) {
            return res.status(400).json({ success: false, message: 'You are already a member of this project' });
        }

        // Create application
        const application = await Application.create({
            project: projectId,
            applicant: user.id,
            applicantName: user.name,
            applicantEmail: user.email,
            message: message || '',
            skills: skills || []
        });

        // Create notification for project creator
        await Notification.create({
            user: project.creator,
            title: 'New Project Application',
            message: `${user.name} has applied to join your project: "${project.title}"`,
            module: 'Project Synergy',
            type: 'project_application',
            relatedProject: projectId,
            relatedApplication: application._id,
            senderName: user.name
        });

        res.status(201).json({ success: true, data: application });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'You have already applied to this project' });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};

// Get applications for a project (for project owner)
const getProjectApplications = async (req, res) => {
    try {
        const projectId = req.params.projectId;
        const user = getUserFromRequest(req);
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        if (project.creator.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project owner can view applications' });
        }

        const applications = await Application.find({ project: projectId })
            .populate('applicant', 'name email')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: applications.length, data: applications });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get my applications (for applicant)
const getMyApplications = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const userId = user.id;

        const applications = await Application.find({ applicant: userId })
            .populate('project', 'title description requiredSkills')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: applications.length, data: applications });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Accept application
const acceptApplication = async (req, res) => {
    try {
        const applicationId = req.params.id;
        const user = getUserFromRequest(req);

        const application = await Application.findById(applicationId);
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        const project = await Project.findById(application.project);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        if (project.creator.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project owner can accept applications' });
        }

        // Update application status
        application.status = 'accepted';
        await application.save();

        // Add applicant to project members
        if (project && !project.members.includes(application.applicant)) {
            project.members.push(application.applicant);
            await project.save();
        }

        // Notify the applicant
        await Notification.create({
            user: application.applicant,
            title: 'Application Accepted',
            message: `Your application to join "${project.title}" has been accepted!`,
            module: 'Project Synergy',
            type: 'application_accepted',
            relatedProject: application.project,
            relatedApplication: application._id
        });

        res.status(200).json({ success: true, data: application });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Reject application
const rejectApplication = async (req, res) => {
    try {
        const applicationId = req.params.id;
        const user = getUserFromRequest(req);

        const application = await Application.findById(applicationId);
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        const project = await Project.findById(application.project);
        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        if (project.creator.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project owner can reject applications' });
        }

        // Update application status
        application.status = 'rejected';
        await application.save();

        // Notify the applicant
        await Notification.create({
            user: application.applicant,
            title: 'Application Not Accepted',
            message: `Your application to join "${project ? project.title : 'the project'}" was not accepted.`,
            module: 'Project Synergy',
            type: 'application_rejected',
            relatedProject: application.project,
            relatedApplication: application._id
        });

        res.status(200).json({ success: true, data: application });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete application
const deleteApplication = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const application = await Application.findById(req.params.id);

        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        const project = await Project.findById(application.project);
        const isOwner = project && project.creator.toString() === user.id.toString();
        const isApplicant = application.applicant.toString() === user.id.toString();

        if (!isOwner && !isApplicant) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this application' });
        }

        await Application.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: 'Application deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    applyToProject,
    getProjectApplications,
    getMyApplications,
    acceptApplication,
    rejectApplication,
    deleteApplication
};
