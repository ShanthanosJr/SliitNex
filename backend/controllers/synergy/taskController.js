const SynergyTask = require('../../models/SynergyTask');
const SynergyProject = require('../../models/SynergyProject');

// Helper: check if user is creator or member of project
const isProjectMember = (project, userId) => {
    const id = userId.toString();
    return project.creator.toString() === id || project.members.map(m => m.toString()).includes(id);
};

// @desc  Get tasks for a project
// @route GET /api/synergy/tasks/:projectId
exports.getTasks = async (req, res) => {
    try {
        const project = await SynergyProject.findById(req.params.projectId);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        if (!isProjectMember(project, req.user._id)) {
            return res.status(403).json({ success: false, message: 'Not a project member' });
        }

        const tasks = await SynergyTask.find({ project: req.params.projectId })
            .populate('assignedTo', 'firstName lastName profilePicture')
            .populate('createdBy', 'firstName lastName')
            .sort({ createdAt: -1 });

        res.json({ success: true, tasks });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Create a task
// @route POST /api/synergy/tasks
exports.createTask = async (req, res) => {
    try {
        const { projectId, title, description, assignedTo, priority, dueDate } = req.body;
        if (!projectId || !title) {
            return res.status(400).json({ success: false, message: 'projectId and title are required' });
        }

        const project = await SynergyProject.findById(projectId);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        if (project.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project creator can add tasks' });
        }

        const task = await SynergyTask.create({
            project: projectId,
            title,
            description: description || '',
            createdBy: req.user._id,
            assignedTo: assignedTo || null,
            priority: priority || 'medium',
            dueDate: dueDate || null
        });

        res.status(201).json({ success: true, task });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Update a task (status, assignedTo, etc.)
// @route PUT /api/synergy/tasks/:id
exports.updateTask = async (req, res) => {
    try {
        const task = await SynergyTask.findById(req.params.id).populate('project');
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        const project = task.project;
        if (!isProjectMember(project, req.user._id)) {
            return res.status(403).json({ success: false, message: 'Not a project member' });
        }

        const allowed = ['title', 'description', 'assignedTo', 'status', 'priority', 'dueDate'];
        allowed.forEach(f => { if (req.body[f] !== undefined) task[f] = req.body[f]; });
        await task.save();

        res.json({ success: true, task });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Delete a task (creator only)
// @route DELETE /api/synergy/tasks/:id
exports.deleteTask = async (req, res) => {
    try {
        const task = await SynergyTask.findById(req.params.id).populate('project');
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        if (task.project.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project creator can delete tasks' });
        }

        await task.deleteOne();
        res.json({ success: true, message: 'Task deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
