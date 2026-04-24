// Mock data for Project Synergy & Dev-Finder
// This data is used for frontend-only demonstration (35% progress)

export const mockProjects = [
    {
        id: 1,
        title: "EduConnect - Student Collaboration Platform",
        description: "A web application that connects SLIIT students for group study sessions, project collaborations, and knowledge sharing. Features include real-time chat, resource sharing, and schedule coordination.",
        requiredSkills: ["React", "Node.js", "MongoDB", "Socket.io"],
        deadline: "2026-04-15",
        teamSize: 4,
        currentMembers: 2,
        owner: "Kasun Perera",
        tasks: [
            { id: 101, title: "Design database schema", assignedTo: "Kasun Perera", status: "Completed" },
            { id: 102, title: "Implement user authentication", assignedTo: "Nimali Silva", status: "In Progress" },
            { id: 103, title: "Create chat UI component", assignedTo: "Unassigned", status: "Pending" }
        ]
    },
    {
        id: 2,
        title: "SmartCanteen - Food Ordering System",
        description: "Mobile-friendly web app for SLIIT canteen that allows students to pre-order food, view menus, and track order status. Reduces waiting time and improves canteen efficiency.",
        requiredSkills: ["React", "Python", "Firebase", "UI/UX"],
        deadline: "2026-05-01",
        teamSize: 3,
        currentMembers: 1,
        owner: "Amaya Fernando",
        tasks: [
            { id: 201, title: "Create wireframes and mockups", assignedTo: "Amaya Fernando", status: "In Progress" },
            { id: 202, title: "Set up Firebase backend", assignedTo: "Unassigned", status: "Pending" },
            { id: 203, title: "Develop menu listing page", assignedTo: "Unassigned", status: "Pending" }
        ]
    },
    {
        id: 3,
        title: "CodeReview AI - Automated Code Analysis",
        description: "An AI-powered tool that helps students improve their code quality by providing automated reviews, suggestions, and best practice recommendations for programming assignments.",
        requiredSkills: ["Python", "Machine Learning", "React", "AWS"],
        deadline: "2026-06-20",
        teamSize: 5,
        currentMembers: 3,
        owner: "Tharindu Jayasinghe",
        tasks: [
            { id: 301, title: "Train ML model for code analysis", assignedTo: "Tharindu Jayasinghe", status: "In Progress" },
            { id: 302, title: "Build REST API endpoints", assignedTo: "Dilshan Rajapaksha", status: "Completed" },
            { id: 303, title: "Create frontend dashboard", assignedTo: "Sachini Kumari", status: "In Progress" },
            { id: 304, title: "Deploy to AWS", assignedTo: "Unassigned", status: "Pending" }
        ]
    }
];

// Available skills for the form
export const availableSkills = [
    "React",
    "Node.js",
    "Python",
    "UI/UX",
    "MongoDB",
    "AWS",
    "Firebase",
    "Machine Learning",
    "Java",
    "Flutter",
    "Docker",
    "PostgreSQL"
];

// Helper function to get status color classes
export const getStatusColor = (status) => {
    switch (status) {
        case "Completed":
            return "bg-green-500/10 text-green-500 border-green-500/30";
        case "In Progress":
            return "bg-yellow-500/10 text-yellow-500 border-yellow-500/30";
        case "Pending":
        default:
            return "bg-gray-500/10 text-gray-400 border-gray-500/30";
    }
};

// Helper function to format date
export const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
};
