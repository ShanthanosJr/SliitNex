const Collaborator = require('../models/Collaborator');
const Notification = require('../models/Notification');
const { getUserFromRequest } = require('../config/testUser');

// Get all collaborators
const getCollaborators = async (req, res) => {
    try {
        let query = {};

        // Filter by skills
        if (req.query.skill) {
            query.skills = { $in: [new RegExp(req.query.skill, 'i')] };
        }

        // Filter by availability
        if (req.query.availability) {
            query.availability = req.query.availability;
        }

        // Search by name, title, or bio
        if (req.query.search) {
            const searchRegex = new RegExp(req.query.search, 'i');
            query.$or = [
                { name: searchRegex },
                { title: searchRegex },
                { bio: searchRegex }
            ];
        }

        const collaborators = await Collaborator.find(query)
            .sort({ rating: -1, projectsCompleted: -1 });

        res.status(200).json({ success: true, count: collaborators.length, data: collaborators });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get single collaborator
const getCollaboratorById = async (req, res) => {
    try {
        const collaborator = await Collaborator.findById(req.params.id);

        if (!collaborator) {
            return res.status(404).json({ success: false, message: 'Collaborator not found' });
        }

        res.status(200).json({ success: true, data: collaborator });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Create collaborator profile (register as a collaborator)
const createCollaborator = async (req, res) => {
    try {
        const { name, title, skills, bio, availability, contactEmail, contactPhone } = req.body;
        const user = getUserFromRequest(req);

        const collaborator = await Collaborator.create({
            user: user.id,
            name: name || user.name,
            title: title || 'Developer',
            skills: skills || [],
            bio: bio || '',
            availability: availability || 'Available',
            contactEmail,
            contactPhone
        });

        res.status(201).json({ success: true, data: collaborator });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// Update collaborator profile
const updateCollaborator = async (req, res) => {
    try {
        const { name, title, skills, bio, availability, contactEmail, contactPhone } = req.body;

        const collaborator = await Collaborator.findById(req.params.id);

        if (!collaborator) {
            return res.status(404).json({ success: false, message: 'Collaborator not found' });
        }

        if (name) collaborator.name = name;
        if (title) collaborator.title = title;
        if (skills) collaborator.skills = skills;
        if (bio !== undefined) collaborator.bio = bio;
        if (availability) collaborator.availability = availability;
        if (contactEmail !== undefined) collaborator.contactEmail = contactEmail;
        if (contactPhone !== undefined) collaborator.contactPhone = contactPhone;

        await collaborator.save();

        res.status(200).json({ success: true, data: collaborator });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete collaborator profile
const deleteCollaborator = async (req, res) => {
    try {
        const collaborator = await Collaborator.findByIdAndDelete(req.params.id);

        if (!collaborator) {
            return res.status(404).json({ success: false, message: 'Collaborator not found' });
        }

        res.status(200).json({ success: true, message: 'Collaborator profile deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Send connection request
const connectWithCollaborator = async (req, res) => {
    try {
        const { message } = req.body;
        const user = getUserFromRequest(req);

        const collaborator = await Collaborator.findById(req.params.id);

        if (!collaborator) {
            return res.status(404).json({ success: false, message: 'Collaborator not found' });
        }

        // Create notification for the collaborator
        await Notification.create({
            user: collaborator.user || user.id,
            title: 'Connection Request',
            message: `${user.name} wants to connect with you${message ? `: "${message}"` : ''}`,
            module: 'Project Synergy',
            type: 'general',
            senderName: user.name
        });

        res.status(200).json({ success: true, message: 'Connection request sent successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get available skills (for filter dropdown)
const getAvailableSkills = async (req, res) => {
    try {
        const collaborators = await Collaborator.find({}, 'skills');
        const allSkills = new Set();

        collaborators.forEach(c => {
            (c.skills || []).forEach(skill => allSkills.add(skill));
        });

        // Add common skills even if no collaborators have them
        const defaultSkills = [
            'React', 'Node.js', 'Python', 'Java', 'Flutter',
            'UI/UX', 'MongoDB', 'AWS', 'Machine Learning',
            'Docker', 'Firebase', 'PostgreSQL', 'TypeScript',
            'Vue.js', 'Angular', 'React Native', 'GraphQL'
        ];
        defaultSkills.forEach(skill => allSkills.add(skill));

        res.status(200).json({ success: true, data: Array.from(allSkills).sort() });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Seed some test collaborators
const seedCollaborators = async (req, res) => {
    try {
        const existingCount = await Collaborator.countDocuments();
        if (existingCount > 0) {
            return res.status(200).json({ success: true, message: 'Collaborators already seeded', count: existingCount });
        }

        const testCollaborators = [
            {
                name: "Kasun Perera",
                title: "Full Stack Developer",
                skills: ["React", "Node.js", "MongoDB", "AWS"],
                availability: "Available",
                rating: 4.8,
                projectsCompleted: 12,
                bio: "3rd year Software Engineering student passionate about web development and cloud technologies.",
                contactEmail: "kasun@example.com"
            },
            {
                name: "Nimali Silva",
                title: "UI/UX Designer",
                skills: ["Figma", "UI/UX", "Adobe XD", "Prototyping"],
                availability: "Busy",
                rating: 4.9,
                projectsCompleted: 8,
                bio: "Creative designer with a keen eye for user experience. Love turning ideas into beautiful interfaces.",
                contactEmail: "nimali@example.com"
            },
            {
                name: "Tharindu Jayasinghe",
                title: "ML Engineer",
                skills: ["Python", "Machine Learning", "TensorFlow", "Data Science"],
                availability: "Available",
                rating: 4.7,
                projectsCompleted: 5,
                bio: "Final year IT student focused on AI/ML. Currently working on computer vision projects.",
                contactEmail: "tharindu@example.com"
            },
            {
                name: "Sachini Kumari",
                title: "Mobile Developer",
                skills: ["Flutter", "React Native", "Firebase", "Dart"],
                availability: "Available",
                rating: 4.6,
                projectsCompleted: 7,
                bio: "Mobile app enthusiast. Built several apps published on Play Store.",
                contactEmail: "sachini@example.com"
            },
            {
                name: "Dilshan Rajapaksha",
                title: "Backend Developer",
                skills: ["Java", "Spring Boot", "PostgreSQL", "Docker"],
                availability: "Limited",
                rating: 4.5,
                projectsCompleted: 10,
                bio: "Enterprise software developer intern. Strong in system design and architecture.",
                contactEmail: "dilshan@example.com"
            }
        ];

        await Collaborator.insertMany(testCollaborators);

        res.status(201).json({ success: true, message: 'Test collaborators seeded', count: testCollaborators.length });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getCollaborators,
    getCollaboratorById,
    createCollaborator,
    updateCollaborator,
    deleteCollaborator,
    connectWithCollaborator,
    getAvailableSkills,
    seedCollaborators
};
