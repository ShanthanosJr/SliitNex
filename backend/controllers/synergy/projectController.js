const SynergyProject = require('../../models/SynergyProject');
const SynergyApplication = require('../../models/SynergyApplication');

// @desc  Get all public projects
// @route GET /api/synergy/projects
exports.getProjects = async (req, res) => {
    try {
        const { search, tag, status } = req.query;
        const filter = {};
        if (status) filter.status = status;
        else filter.status = { $in: ['open', 'in-progress'] };
        
        if (tag) filter.tags = { $in: [tag] };
        if (search) filter.title = { $regex: search, $options: 'i' };

        const projects = await SynergyProject.find(filter)
            .populate('creator', 'firstName lastName profilePicture')
            .populate('members', 'firstName lastName profilePicture')
            .sort({ createdAt: -1 });

        res.json({ success: true, projects });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Get projects I created
// @route GET /api/synergy/projects/my-created
exports.getMyCreatedProjects = async (req, res) => {
    try {
        const projects = await SynergyProject.find({ creator: req.user._id })
            .populate('members', 'firstName lastName profilePicture')
            .sort({ createdAt: -1 });
        res.json({ success: true, projects });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Get projects I joined (not as creator)
// @route GET /api/synergy/projects/my-joined
exports.getMyJoinedProjects = async (req, res) => {
    try {
        const projects = await SynergyProject.find({ 
            members: req.user._id,
            creator: { $ne: req.user._id }
        })
            .populate('creator', 'firstName lastName profilePicture')
            .populate('members', 'firstName lastName profilePicture')
            .sort({ createdAt: -1 });
        res.json({ success: true, projects });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Get single project with details and applications (if owner)
// @route GET /api/synergy/projects/:id
exports.getProject = async (req, res) => {
    try {
        const project = await SynergyProject.findById(req.params.id)
            .populate('creator', 'firstName lastName profilePicture email')
            .populate('members', 'firstName lastName profilePicture');

        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });

        let applications = [];
        let myApplication = null;

        // If requester is owner, show all applications
        if (project.creator._id.toString() === req.user._id.toString()) {
            applications = await SynergyApplication.find({ project: project._id })
                .populate('applicant', 'firstName lastName profilePicture email year semester trustScore');
        } else {
            // Otherwise show requester's own application status
            myApplication = await SynergyApplication.findOne({ 
                project: project._id, 
                applicant: req.user._id 
            });
        }

        res.json({ success: true, project, applications, myApplication });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Create a project
// @route POST /api/synergy/projects
exports.createProject = async (req, res) => {
    try {
        const { title, description, requiredRoles, maxMembers, tags, deadline, githubUrl } = req.body;
        
        const project = await SynergyProject.create({
            title,
            description,
            creator: req.user._id,
            members: [req.user._id], // Creator is automatically a member
            requiredRoles: requiredRoles || [],
            maxMembers: maxMembers || 5,
            tags: tags || [],
            deadline: deadline || null,
            githubUrl: githubUrl || ''
        });

        res.status(201).json({ success: true, project });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Update a project
// @route PUT /api/synergy/projects/:id
exports.updateProject = async (req, res) => {
    try {
        const project = await SynergyProject.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        if (project.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const allowed = ['title', 'description', 'requiredRoles', 'maxMembers', 'tags', 'deadline', 'githubUrl', 'status', 'isOpen'];
        allowed.forEach(field => {
            if (req.body[field] !== undefined) project[field] = req.body[field];
        });
        
        await project.save();
        res.json({ success: true, project });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// @desc  Delete a project
// @route DELETE /api/synergy/projects/:id
exports.deleteProject = async (req, res) => {
    try {
        const project = await SynergyProject.findById(req.params.id);
        if (!project) return res.status(404).json({ success: false, message: 'Project not found' });
        if (project.creator.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }
        await project.deleteOne();
        await SynergyApplication.deleteMany({ project: req.params.id });
        res.json({ success: true, message: 'Project deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
