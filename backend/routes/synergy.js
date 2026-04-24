const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

const projectCtrl = require('../controllers/synergy/projectController');
const applicationCtrl = require('../controllers/synergy/applicationController');
const taskCtrl = require('../controllers/synergy/taskController');
const bountyCtrl = require('../controllers/synergy/bountyController');
const collaboratorCtrl = require('../controllers/synergy/collaboratorController');
const contractCtrl = require('../controllers/synergy/contractController');

// Health Check
router.get('/health', (req, res) => {
    res.json({ success: true, message: "Synergy API working" });
});


// ─── Project Applications ──────────────────────────────────────────────────
router.post('/projects/:projectId/apply', protect, applicationCtrl.applyToProject);
router.get('/projects/:projectId/applications', protect, applicationCtrl.getProjectApplications);
router.get('/applications/my', protect, applicationCtrl.getMyApplications);
router.patch('/applications/:id/accept', protect, applicationCtrl.acceptApplication);
router.patch('/applications/:id/reject', protect, applicationCtrl.rejectApplication);

// ─── Projects ───────────────────────────────────────────────────────────────
router.get('/projects', protect, projectCtrl.getProjects);
router.post('/projects', protect, projectCtrl.createProject);
router.get('/projects/my-created', protect, projectCtrl.getMyCreatedProjects);
router.get('/projects/my-joined', protect, projectCtrl.getMyJoinedProjects);
router.get('/projects/:id', protect, projectCtrl.getProject);
router.put('/projects/:id', protect, projectCtrl.updateProject);
router.delete('/projects/:id', protect, projectCtrl.deleteProject);

// ─── Tasks ───────────────────────────────────────────────────────────────────
router.get('/tasks/:projectId', protect, taskCtrl.getTasks);
router.post('/tasks', protect, taskCtrl.createTask);
router.put('/tasks/:id', protect, taskCtrl.updateTask);
router.delete('/tasks/:id', protect, taskCtrl.deleteTask);

// ─── Bounties ─────────────────────────────────────────────────────────────────
router.get('/bounties', protect, bountyCtrl.getBounties);
router.post('/bounties', protect, bountyCtrl.createBounty);
router.get('/bounties/my-created', protect, bountyCtrl.getMyCreatedBounties);
router.get('/bounties/my-assigned', protect, bountyCtrl.getMyAssignedBounties);
router.get('/bounties/:id', protect, bountyCtrl.getBounty);
router.post('/bounties/:id/apply', protect, bountyCtrl.applyToBounty);
router.patch('/bounties/applications/:id/accept', protect, bountyCtrl.acceptBountyApplication);
router.patch('/bounties/applications/:id/reject', protect, (req, res) => res.json({ success: true, message: 'Application rejected' })); // Placeholder for now
router.patch('/bounties/:id/complete', protect, bountyCtrl.completeBounty);
router.delete('/bounties/:id', protect, bountyCtrl.deleteBounty);

// ─── Contracts ───────────────────────────────────────────────────────────────
router.get('/contracts', protect, contractCtrl.getMyContracts);
router.patch('/contracts/:id/complete', protect, contractCtrl.completeContract);
router.patch('/contracts/:id/cancel', protect, contractCtrl.cancelContract);

// ─── Collaborators (Dev Finder) ───────────────────────────────────────────────
router.get('/collaborators/me', protect, collaboratorCtrl.getMyProfile);
router.put('/collaborators/me', protect, collaboratorCtrl.upsertMyProfile);
router.get('/collaborators', protect, collaboratorCtrl.getCollaborators);

module.exports = router;
