const Task = require('../models/Task');
const Project = require('../models/Project');
const Notification = require('../models/Notification');
const { getUserFromRequest } = require('../config/testUser');

const isProjectMember = (project, userId) => {
    if (!project || !userId) return false;
    const isOwner = project.creator?.toString() === userId.toString();
    const isMember = (project.members || []).some((memberId) => memberId.toString() === userId.toString());
    return isOwner || isMember;
};

// Create task
const createTask = async (req, res) => {
    try {
        const { title, projectId, description, priority, dueDate } = req.body;
        const user = getUserFromRequest(req);
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({ success: false, message: 'Project not found' });
        }

        if (!isProjectMember(project, user.id)) {
            return res.status(403).json({ success: false, message: 'Only project members can create tasks' });
        }

        const task = await Task.create({
            title,
            project: projectId,
            description: description || '',
            priority: priority || 'medium',
            dueDate: dueDate ? new Date(dueDate) : null,
            status: 'open'
        });
        res.status(201).json({ success: true, data: task });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// Get tasks for a project
const getTasksForProject = async (req, res) => {
    try {
        const tasks = await Task.find({ project: req.params.projectId })
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: tasks.length, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get single task
const getTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
        res.status(200).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update task
const updateTask = async (req, res) => {
    try {
        const { title, description, priority, dueDate, status } = req.body;
        const user = getUserFromRequest(req);

        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        const project = await Project.findById(task.project);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        if (!isProjectMember(project, user.id)) {
            return res.status(403).json({ success: false, message: 'Only project members can update tasks' });
        }

        if (title) task.title = title;
        if (description !== undefined) task.description = description;
        if (priority) task.priority = priority;
        if (dueDate) task.dueDate = new Date(dueDate);
        if (status) task.status = status;

        await task.save();
        res.status(200).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Assign task to user
const assignTask = async (req, res) => {
    try {
        const { assignedToId, assignedToName } = req.body;
        const user = getUserFromRequest(req);

        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        const project = await Project.findById(task.project);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        if (project.creator.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project owner can assign tasks' });
        }

        task.assignedTo = assignedToId || user.id;
        task.status = 'assigned';
        await task.save();

        // Notify assigned user
        await Notification.create({
            user: assignedToId || user.id,
            title: 'Task Assigned',
            message: `You have been assigned to the task: "${task.title}"`,
            module: 'Project Synergy',
            type: 'task_assigned',
            relatedProject: task.project
        });

        res.status(200).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Unassign task
const unassignTask = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const task = await Task.findById(req.params.id);
        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        const project = await Project.findById(task.project);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        if (project.creator.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project owner can unassign tasks' });
        }

        task.assignedTo = null;
        task.status = 'open';
        await task.save();

        res.status(200).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Complete task
const completeTask = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const task = await Task.findById(req.params.id);

        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        const project = await Project.findById(task.project);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        const isOwner = project.creator.toString() === user.id.toString();
        const isMember = isProjectMember(project, user.id);

        if (!isMember) {
            return res.status(403).json({ success: false, message: 'Only project members can complete tasks' });
        }

        if (task.assignedTo && task.assignedTo.toString() !== user.id.toString() && !isOwner) {
            return res.status(403).json({ success: false, message: 'Only the assignee or project owner can complete this task' });
        }

        task.status = 'completed';
        await task.save();

        res.status(200).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete task
const deleteTask = async (req, res) => {
    try {
        const user = getUserFromRequest(req);
        const task = await Task.findById(req.params.id);

        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        const project = await Project.findById(task.project);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        if (project.creator.toString() !== user.id.toString()) {
            return res.status(403).json({ success: false, message: 'Only the project owner can delete tasks' });
        }

        await Task.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Task deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get my assigned tasks
const getMyTasks = async (req, res) => {
    try {
        const user = getUserFromRequest(req);

        const tasks = await Task.find({ assignedTo: user.id })
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: tasks.length, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createTask,
    getTasksForProject,
    getTaskById,
    updateTask,
    assignTask,
    unassignTask,
    completeTask,
    deleteTask,
    getMyTasks
};
