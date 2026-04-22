const Project = require('../models/Project');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const { getUserFromRequest } = require('../config/testUser');

// Create project
const createProject = async (req, res) => {
    try {
        const { title, description, requiredSkills, teamSize, deadline } = req.body;
        const user = getUserFromRequest(req);

        const project = await Project.create({
            title,
            description,
            requiredSkills,
            teamSize,
            deadline: deadline ? new Date(deadline) : null,
            creator: user.id,
            creatorName: user.name || 'Unknown User',
            members: [user.id]
        });
        res.status(201).json({ success: true, data: project });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// Get all projects
const getProjects = async (req, res) => {
    try {
        let query = {};
        if (req.query.skills) {
            const skillsArray = req.query.skills.split(',');
            query.requiredSkills = { $in: skillsArray };
        }
        if (req.query.status) {
            query.status = req.query.status;
        }
        const projects = await Project.find(query).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: projects.length, data: projects });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get single project
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update project
const updateProject = async (req, res) => {
    try {
        const { title, description, requiredSkills, teamSize, deadline, status } = req.body;
        const user = getUserFromRequest(req);

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        if (project.creator.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project owner can update this project' });
        }

        // Update fields
        if (title) project.title = title;
        if (description) project.description = description;
        if (requiredSkills) project.requiredSkills = requiredSkills;
        if (teamSize) project.teamSize = teamSize;
        if (deadline) project.deadline = new Date(deadline);
        if (status) project.status = status;

        await project.save();

        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete project
const deleteProject = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        if (project.creator.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project owner can delete this project' });
        }

        // Delete all tasks associated with project
        await Task.deleteMany({ project: req.params.id });

        // Delete the project
        await Project.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: 'Project and associated tasks deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Join project (direct join without application)
const joinProject = async (req, res) => {
    try {
        const user = getUserFromRequest(req);

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        // Check if user is the creator
        if (project.creator.toString() === user.id.toString()) {
            return res.status(400).json({ success: false, message: 'You are the owner of this project' });
        }

        // Check team capacity
        if (project.members.length >= project.teamSize) {
            return res.status(400).json({ success: false, message: 'Team is already full' });
        }

        if (!project.members.includes(user.id)) {
            project.members.push(user.id);
            await project.save();

            // Notify project creator
            await Notification.create({
                user: project.creator,
                title: 'New Team Member',
                message: `${user.name} has joined your project: "${project.title}"`,
                module: 'Project Synergy',
                type: 'project_update',
                relatedProject: project._id,
                senderName: user.name
            });
        }
        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Leave project
const leaveProject = async (req, res) => {
    try {
        const user = getUserFromRequest(req);

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        // Cannot leave if you're the creator
        if (project.creator.toString() === user.id.toString()) {
            return res.status(400).json({ success: false, message: 'Creator cannot leave the project. Transfer ownership or delete the project.' });
        }

        project.members = project.members.filter(m => m.toString() !== user.id.toString());
        await project.save();

        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Remove member from project
const removeMember = async (req, res) => {
    try {
        const { memberId } = req.body;
        const user = getUserFromRequest(req);

        const project = await Project.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        if (project.creator.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project owner can remove members' });
        }

        // Cannot remove the creator
        if (project.creator.toString() === memberId) {
            return res.status(400).json({ success: false, message: 'Cannot remove project creator' });
        }

        project.members = project.members.filter(m => m.toString() !== memberId);
        await project.save();

        // Notify removed member
        await Notification.create({
            user: memberId,
            title: 'Removed from Project',
            message: `You have been removed from the project: "${project.title}"`,
            module: 'Project Synergy',
            type: 'project_update',
            relatedProject: project._id
        });

        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get my projects (projects I created)
const getMyProjects = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const userId = user.id;

        const projects = await Project.find({ creator: userId })
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: projects.length, data: projects });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get projects I'm a member of
const getJoinedProjects = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const userId = user.id;

        const projects = await Project.find({ members: userId, creator: { $ne: userId } })
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: projects.length, data: projects });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    joinProject,
    leaveProject,
    removeMember,
    getMyProjects,
    getJoinedProjects
};
