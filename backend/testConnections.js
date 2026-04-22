require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function testConnections() {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const users = await User.find().limit(2);
    if (users.length < 2) {
        console.log('Need at least 2 users');
        process.exit(0);
    }

    const A = users[0];
    const B = users[1];

    console.log(`User A: ${A.firstName} (${A._id})`);
    console.log(`User B: ${B.firstName} (${B._id})`);

    // Reset swipes and connections
    await User.updateOne({ _id: A._id }, { $set: { swipes: [], connections: [] } });
    await User.updateOne({ _id: B._id }, { $set: { swipes: [], connections: [] } });

    console.log('--- Simulation Start ---');

    console.log('A swipes like on B...');
    let currentUser = await User.findById(A._id);
    let targetUser = await User.findById(B._id);
    
    currentUser.swipes.push({ targetUserId: targetUser._id, action: 'like' });
    await currentUser.save();
    
    console.log('B swipes like on A...');
    currentUser = await User.findById(B._id);
    targetUser = await User.findById(A._id);
    
    currentUser.swipes.push({ targetUserId: targetUser._id, action: 'like' });
    await currentUser.save();
    
    // Simulating the exact logic from controller
    const mutualSwipe = (targetUser.swipes || []).find(
        s => s.targetUserId.toString() === currentUser._id.toString() && (s.action === 'like' || s.action === 'superlike')
    );
    
    console.log('Mutual Swipe Found?', !!mutualSwipe);
    if (mutualSwipe) {
        console.log('Executing connection match logic...');
        try {
            currentUser.connections.push({ userId: targetUser._id, status: 'accepted' });
            targetUser.connections.push({ userId: currentUser._id, status: 'accepted' });
            
            await currentUser.save();
            await targetUser.save();
            console.log('Successfully saved mutually connected users!');
        } catch (e) {
            console.error('Save failed!', e);
        }
    }

    const aVerify = await User.findById(A._id).populate('connections.userId');
    console.log(`Final Verify - User A connections length: ${aVerify.connections.length}`);
    if (aVerify.connections.length > 0) {
        const c = aVerify.connections[0];
        console.log(`Connection 0 -> userId exists?: ${!!c.userId}, populated name: ${c.userId ? c.userId.firstName : 'EMPTY'}`);
    }

    process.exit(0);
}

testConnections();
