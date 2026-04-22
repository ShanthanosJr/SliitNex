const mongoose = require('mongoose');
require('dotenv').config();

const createIndexes = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const User = require('./models/User');

        // Create indexes for better performance
        await User.collection.createIndex({ year: 1, semester: 1 });
        await User.collection.createIndex({ relationshipGoals: 1 });
        await User.collection.createIndex({ interests: 1 });
        await User.collection.createIndex({ hobbies: 1 });
        await User.collection.createIndex({ vibeTags: 1 });
        await User.collection.createIndex({ trustScore: -1 });
        await User.collection.createIndex({ firstName: 1, lastName: 1 });
        await User.collection.createIndex({ incognitoAlias: 1 });
        await User.collection.createIndex({ 'connections.userId': 1 });
        await User.collection.createIndex({ 'swipes.targetUserId': 1 });
        await User.collection.createIndex({ savedProfiles: 1 });

        console.log('Database indexes created successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error creating indexes:', error);
        process.exit(1);
    }
};

createIndexes();