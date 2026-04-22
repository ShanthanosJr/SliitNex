const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Import controllers
const {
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
} = require('../controllers/projectController');

const {
    createTask,
    getTasksForProject,
    getTaskById,
    updateTask,
    assignTask,
    unassignTask,
    completeTask,
    deleteTask,
    getMyTasks
} = require('../controllers/taskController');

const {
    createBounty,
    getBounties,
    getBountyById,
    updateBounty,
    deleteBounty,
    expressInterest,
    assignBounty,
    completeBounty,
    getMyBounties
} = require('../controllers/bountyController');

const {
    applyToProject,
    getProjectApplications,
    getMyApplications,
    acceptApplication,
    rejectApplication,
    deleteApplication
} = require('../controllers/applicationController');

const {
    createNotification,
    getNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications
} = require('../controllers/notificationController');

const {
    getCollaborators,
    getCollaboratorById,
    createCollaborator,
    updateCollaborator,
    deleteCollaborator,
    connectWithCollaborator,
    getAvailableSkills,
    seedCollaborators
} = require('../controllers/collaboratorController');

// ==================== PROJECT ROUTES ====================
// GET /api/synergy/projects - Get all projects
// POST /api/synergy/projects - Create a project
router.route('/projects')
    .get(protect, getProjects)
    .post(protect, createProject);

// GET /api/synergy/projects/my - Get my created projects
router.get('/projects/my', protect, getMyProjects);

// GET /api/synergy/projects/joined - Get projects I've joined
router.get('/projects/joined', protect, getJoinedProjects);

// GET /api/synergy/projects/:id - Get single project
// PUT /api/synergy/projects/:id - Update project
// DELETE /api/synergy/projects/:id - Delete project
router.route('/projects/:id')
    .get(protect, getProjectById)
    .put(protect, updateProject)
    .delete(protect, deleteProject);

// POST /api/synergy/projects/:id/join - Join a project
router.post('/projects/:id/join', protect, joinProject);

// POST /api/synergy/projects/:id/leave - Leave a project
router.post('/projects/:id/leave', protect, leaveProject);

// POST /api/synergy/projects/:id/remove-member - Remove member from project
router.post('/projects/:id/remove-member', protect, removeMember);

// ==================== TASK ROUTES ====================
// POST /api/synergy/tasks - Create a task
router.post('/tasks', protect, createTask);

// GET /api/synergy/tasks/my - Get my assigned tasks
router.get('/tasks/my', protect, getMyTasks);

// GET /api/synergy/projects/:projectId/tasks - Get tasks for a project
router.get('/projects/:projectId/tasks', protect, getTasksForProject);

// GET /api/synergy/tasks/:id - Get single task
// PUT /api/synergy/tasks/:id - Update task
// DELETE /api/synergy/tasks/:id - Delete task
router.route('/tasks/:id')
    .get(protect, getTaskById)
    .put(protect, updateTask)
    .delete(protect, deleteTask);

// PATCH /api/synergy/tasks/:id/complete - Mark task as complete
router.patch('/tasks/:id/complete', protect, completeTask);

// PATCH /api/synergy/tasks/:id/assign - Assign task to user
router.patch('/tasks/:id/assign', protect, assignTask);

// PATCH /api/synergy/tasks/:id/unassign - Unassign task
router.patch('/tasks/:id/unassign', protect, unassignTask);

// ==================== BOUNTY ROUTES ====================
// GET /api/synergy/bounties - Get all bounties
// POST /api/synergy/bounties - Create a bounty
router.route('/bounties')
    .get(protect, getBounties)
    .post(protect, createBounty);

// GET /api/synergy/bounties/my - Get my posted bounties
router.get('/bounties/my', protect, getMyBounties);

// GET /api/synergy/bounties/:id - Get single bounty
// PUT /api/synergy/bounties/:id - Update bounty
// DELETE /api/synergy/bounties/:id - Delete bounty
router.route('/bounties/:id')
    .get(protect, getBountyById)
    .put(protect, updateBounty)
    .delete(protect, deleteBounty);

// POST /api/synergy/bounties/:id/interest - Express interest in bounty
router.post('/bounties/:id/interest', protect, expressInterest);

// PATCH /api/synergy/bounties/:id/assign - Assign bounty to user
router.patch('/bounties/:id/assign', protect, assignBounty);

// PATCH /api/synergy/bounties/:id/complete - Mark bounty as complete
router.patch('/bounties/:id/complete', protect, completeBounty);

// ==================== APPLICATION ROUTES ====================
// POST /api/synergy/projects/:projectId/apply - Apply to a project
router.post('/projects/:projectId/apply', protect, applyToProject);

// GET /api/synergy/projects/:projectId/applications - Get applications for a project
router.get('/projects/:projectId/applications', protect, getProjectApplications);

// GET /api/synergy/applications/my - Get my applications
router.get('/applications/my', protect, getMyApplications);

// PATCH /api/synergy/applications/:id/accept - Accept application
router.patch('/applications/:id/accept', protect, acceptApplication);

// PATCH /api/synergy/applications/:id/reject - Reject application
router.patch('/applications/:id/reject', protect, rejectApplication);

// DELETE /api/synergy/applications/:id - Delete application
router.delete('/applications/:id', protect, deleteApplication);

// ==================== NOTIFICATION ROUTES ====================
// GET /api/synergy/notifications - Get notifications for user
// POST /api/synergy/notifications - Create notification
router.route('/notifications')
    .get(protect, getNotifications)
    .post(protect, createNotification);

// GET /api/synergy/notifications/unread-count - Get unread count
router.get('/notifications/unread-count', protect, getUnreadCount);

// POST /api/synergy/notifications/mark-all-read - Mark all as read
router.post('/notifications/mark-all-read', protect, markAllAsRead);

// DELETE /api/synergy/notifications/delete-all - Delete all notifications
router.delete('/notifications/delete-all', protect, deleteAllNotifications);

// PATCH /api/synergy/notifications/:id/read - Mark single notification as read
router.patch('/notifications/:id/read', protect, markAsRead);

// DELETE /api/synergy/notifications/:id - Delete single notification
router.delete('/notifications/:id', protect, deleteNotification);

// ==================== COLLABORATOR ROUTES ====================
// GET /api/synergy/collaborators - Get all collaborators
// POST /api/synergy/collaborators - Create collaborator profile
router.route('/collaborators')
    .get(protect, getCollaborators)
    .post(protect, createCollaborator);

// GET /api/synergy/collaborators/skills - Get available skills for filter
router.get('/collaborators/skills', protect, getAvailableSkills);

// POST /api/synergy/collaborators/seed - Seed test collaborators
router.post('/collaborators/seed', protect, seedCollaborators);

// GET /api/synergy/collaborators/:id - Get single collaborator
// PUT /api/synergy/collaborators/:id - Update collaborator profile
// DELETE /api/synergy/collaborators/:id - Delete collaborator profile
router.route('/collaborators/:id')
    .get(protect, getCollaboratorById)
    .put(protect, updateCollaborator)
    .delete(protect, deleteCollaborator);

// POST /api/synergy/collaborators/:id/connect - Send connection request
router.post('/collaborators/:id/connect', protect, connectWithCollaborator);

module.exports = router;
