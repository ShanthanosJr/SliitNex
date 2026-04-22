const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Community = require('../models/Community');
const Conversation = require('../models/Conversation');

// Load env vars
dotenv.config();

const communitiesData = [
    {
        name: 'SLIIT FOSS Community',
        description: 'The Free and Open Source Software community of SLIIT. A place for open source enthusiasts to collaborate, learn, and contribute to global projects.',
        category: 'Technology',
        rules: ['Respect open source licenses', 'Help beginners', 'No spamming'],
        icon: 'https://avatars.githubusercontent.com/u/10850756?s=200&v=4',
        banner: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80',
        isPublic: true,
        tags: ['Open Source', 'Programming', 'Linux', 'Collaboration']
    },
    {
        name: 'SLIIT MS Club',
        description: 'SLIIT Microsoft Student Community. Dedicated to empowering students through Microsoft technologies, Azure, and professional development.',
        category: 'Technology',
        rules: ['Be professional', 'Share knowledge', 'Participate actively'],
        icon: 'https://img.icons8.com/color/480/microsoft.png',
        banner: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80',
        isPublic: true,
        tags: ['Microsoft', 'Azure', 'C#', 'Cloud']
    },
    {
        name: 'SLIIT eSports',
        description: 'The official gaming community of SLIIT. Find teammates, join tournaments, and discuss your favorite games from Valorant to DOTA 2.',
        category: 'Gaming',
        rules: ['No toxicity', 'Fair play only', 'Have fun'],
        icon: 'https://img.icons8.com/color/480/controller.png',
        banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80',
        isPublic: true,
        tags: ['Gaming', 'Esports', 'Valorant', 'Tournaments']
    },
    {
        name: 'Software Engineering Club',
        description: 'A community for Software Engineering undergraduates. Discuss algorithms, architectures, assignments, and secure internships.',
        category: 'Academic',
        rules: ['No assignment plagiarism', 'Constructive feedback only'],
        icon: 'https://img.icons8.com/color/480/code.png',
        banner: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80',
        isPublic: true,
        tags: ['Software Engineering', 'Algorithms', 'Internships']
    },
    {
        name: 'FCIT Batch 23/24 Group',
        description: 'General hangout for the computing faculty (Freshers/Sophomores). Ask questions about modules, exams, and campus life.',
        category: 'General',
        rules: ['Keep it related to campus life', 'Be respectful to peers'],
        icon: 'https://img.icons8.com/color/480/university.png',
        banner: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80',
        isPublic: true,
        tags: ['FCIT', 'Freshers', 'Campus Life']
    }
];

// Connect to DB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB Connected for Seeding...');
    } catch (error) {
        console.error('Error connecting to MongoDB:', error.message);
        process.exit(1);
    }
};

const seedCommunities = async () => {
    try {
        console.log('Starting community seeding...');

        for (const cData of communitiesData) {
            let community = await Community.findOne({ name: cData.name });

            if (!community) {
                // 1. Create the Community
                community = await Community.create({
                    name: cData.name,
                    description: cData.description,
                    category: cData.category,
                    rules: cData.rules,
                    icon: cData.icon,
                    banner: cData.banner,
                    isPublic: cData.isPublic,
                    tags: cData.tags,
                    memberCount: 0
                });
                console.log(`Created Community: ${community.name}`);
            } else {
                console.log(`Community already exists: ${community.name}`);
                // Update basic fields just in case
                community.description = cData.description;
                community.icon = cData.icon;
                await community.save();
            }

            // 2. Ensure Conversation exists and is wired up correctly
            let conversation;
            if (community.conversationId) {
                conversation = await Conversation.findById(community.conversationId);
            }

            if (!conversation) {
                // Also check by name and type in case it became unhooked
                conversation = await Conversation.findOne({ name: community.name, type: 'community' });

                if (!conversation) {
                    conversation = await Conversation.create({
                        name: community.name,
                        type: 'community',
                        participants: [],
                        groupIcon: community.icon,
                        description: community.description
                    });
                    console.log(`Created Conversation for: ${community.name}`);
                }
                
                community.conversationId = conversation._id;
                await community.save();
                console.log(`Bound Conversation to Community: ${community.name}`);
            }
        }

        console.log('Seeding completed successfully!');
        process.exit();
    } catch (error) {
        console.error('Error seeding communities:', error);
        process.exit(1);
    }
};

// Execute
connectDB().then(() => {
    seedCommunities();
});
