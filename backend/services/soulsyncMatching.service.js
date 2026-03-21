const User = require('../models/User');

const calculateMatchScore = (currentUser, targetUser) => {
    let score = 0;

    // 1. Interests Overlap (weight: 3 per common interest)
    const currentUserInterests = currentUser.interests || [];
    const targetInterests = targetUser.interests || [];
    const commonInterests = currentUserInterests.filter(i => targetInterests.includes(i));
    score += commonInterests.length * 3;

    // 2. Hobbies Overlap (weight: 2 per common hobby)
    const currentUserHobbies = currentUser.hobbies || [];
    const targetHobbies = targetUser.hobbies || [];
    const commonHobbies = currentUserHobbies.filter(h => targetHobbies.includes(h));
    score += commonHobbies.length * 2;

    // 3. Same Relationship Goal (weight: 5)
    if (currentUser.relationshipGoals && currentUser.relationshipGoals === targetUser.relationshipGoals) {
        score += 5;
    }

    // 4. Same Year/Semester Bonus (weight: 2)
    if (currentUser.year === targetUser.year) score += 2;
    if (currentUser.semester === targetUser.semester) score += 2;

    return {
        score,
        commonInterests,
        commonHobbies
    };
};

const getSuggestedMatches = async (userId, filters = {}) => {
    // Fetch Current User
    const currentUser = await User.findById(userId);
    if (!currentUser) throw new Error('User not found');

    const blockedUsers = currentUser.blockedUsers || [];
    const swipedUsers = (currentUser.swipes || []).map(s => s.targetUserId);
    const connectedUsers = (currentUser.connections || []).map(c => c.userId);

    // Construct Query: Exclude self, blocked, swiped, and connected users
    let query = {
        _id: { $ne: currentUser._id, $nin: [...blockedUsers, ...swipedUsers, ...connectedUsers] }
    };

    // Apply advanced filters
    if (filters.year) query.year = filters.year;
    if (filters.semester) query.semester = filters.semester;
    if (filters.relationshipGoals && filters.relationshipGoals !== 'any') {
        query.relationshipGoals = filters.relationshipGoals;
    }
    
    // Advanced searches
    if (filters.name) {
        query.$or = [
            { firstName: { $regex: filters.name, $options: 'i' } },
            { lastName: { $regex: filters.name, $options: 'i' } },
            { incognitoAlias: { $regex: filters.name, $options: 'i' } } // Can query alias too
        ];
    }
    if (filters.interest) query.interests = { $in: [new RegExp(filters.interest, 'i')] };
    if (filters.hobby) query.hobbies = { $in: [new RegExp(filters.hobby, 'i')] };
    if (filters.vibe) query.vibeTags = { $in: [new RegExp(filters.vibe, 'i')] };
    if (filters.minTrustScore) query.trustScore = { $gte: parseInt(filters.minTrustScore) };

    // Fetch potential users
    const potentialUsers = await User.find(query)
        .select('firstName lastName age gender interests hobbies bio profilePicture relationshipGoals year semester isIncognito incognitoAlias incognitoAvatar');

    // Score and Sort
    const scoredMatches = potentialUsers.map(targetUser => {
        const { score, commonInterests, commonHobbies } = calculateMatchScore(currentUser, targetUser);

        let displayData = { ...targetUser._doc };

        // Apply Incognito Sanitize logic for the discovery feed
        if (targetUser.isIncognito) {
            displayData.firstName = targetUser.incognitoAlias || 'Anonymous Student';
            displayData.lastName = '';
            displayData.profilePicture = targetUser.incognitoAvatar || '🕵️‍♂️';
        }

        return {
            profile: displayData,
            score,
            commonInterests,
            commonHobbies
        };
    });

    // Sort by descending score
    scoredMatches.sort((a, b) => b.score - a.score);

    return scoredMatches;
};

module.exports = { getSuggestedMatches };
