const mongoose = require('mongoose');
const Community = require('./models/Community');
require('dotenv').config();

const seedCommunities = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        
        const count = await Community.countDocuments();
        if (count > 0) {
            console.log('Communities already exist.');
            process.exit();
        }

        await Community.create([
            { name: 'SLIIT Innovators', description: 'A community for tech-savvy students at SLIIT.', avatar: '💡' },
            { name: 'SoulSync Hub', description: 'The central meeting point for all SoulSync users.', avatar: '✨' },
            { name: 'Uni-Mart Resellers', description: 'A group for frequent traders on the marketplace.', avatar: '🛍️' },
            { name: 'Study Partners SLIIT', description: 'Find help for your modules and assignments.', avatar: '📚' }
        ]);

        console.log('Seed successful.');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedCommunities();
