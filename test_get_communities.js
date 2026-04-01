const mongoose = require('mongoose');
const User = require('./backend/models/User');
const Conversation = require('./backend/models/Conversation');
const Community = require('./backend/models/Community');

async function check() {
    try {
        await mongoose.connect('mongodb://localhost:27017/sliitnex');
        console.log('Connected to MongoDB');
        
        const communityCount = await Community.countDocuments();
        console.log('Total Communities in DB:', communityCount);
        
        const allCommunities = await Community.find();
        console.log('Communities:', allCommunities.map(c => c.name));
        
        const communityConvs = await Conversation.find({ type: 'community' });
        console.log('Community Conversations:', communityConvs.map(c => c.name));
        
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
check();
