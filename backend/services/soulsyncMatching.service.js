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

    // 5. Music Overlap (weight: 2 per genre, 3 per artist)
    const currentUserGenres = currentUser.favoriteGenres || [];
    const targetGenres = targetUser.favoriteGenres || [];
    const commonGenres = currentUserGenres.filter(g => targetGenres.includes(g));
    const musicScoreFromGenres = commonGenres.length * 2;

    const currentUserArtists = currentUser.favoriteArtists || [];
    const targetArtists = targetUser.favoriteArtists || [];
    const commonArtists = currentUserArtists.filter(a => targetArtists.includes(a));
    const musicScoreFromArtists = commonArtists.length * 3;

    const musicScore = musicScoreFromGenres + musicScoreFromArtists;
    score += musicScore;

    return {
        score,
        commonInterests,
        commonHobbies,
        commonGenres,
        commonArtists,
        musicScore
    };
};

const getSuggestedMatches = async (userId, filters = {}) => {
    // Fetch Current User
    const currentUser = await User.findById(userId);
    if (!currentUser) throw new Error('User not found');

    const blockedUsers = currentUser.blockedUsers || [];
    const swipedUsers = (currentUser.swipes || [])
        .filter(s => s.action === 'like' || s.action === 'superlike')
        .map(s => s.targetUserId);
    const connectedUsers = (currentUser.connections || []).map(c => c.userId);
    const savedUsers = currentUser.savedProfiles || [];

    // If there's a search query, search across all users (except blocked and self)
    // Otherwise, use the normal matching logic that excludes swiped/connected users
    let query;
    if (filters.name || filters.interests || filters.hobbies || filters.vibeTags) {
        // Search mode: exclude only self and blocked users
        query = {
            _id: { $ne: currentUser._id, $nin: blockedUsers }
        };
    } else {
        // Normal matching mode: exclude swiped and connected users too
        query = {
            _id: { $ne: currentUser._id, $nin: [...blockedUsers, ...swipedUsers, ...connectedUsers, ...savedUsers] }
        };
    }

    // Apply advanced filters
    if (filters.year && filters.year.length > 0) query.year = { $in: filters.year.map(y => parseInt(y)) };
    if (filters.semester) query.semester = parseInt(filters.semester);
    if (filters.relationshipGoals && filters.relationshipGoals !== 'any') {
        query.relationshipGoals = filters.relationshipGoals;
    }
    
    // Advanced searches
    if (filters.name) {
        const nameRegex = new RegExp(filters.name, 'i');
        query.$or = [
            { firstName: nameRegex },
            { lastName: nameRegex },
            { incognitoAlias: nameRegex }
        ];
    }
    if (filters.interests && filters.interests.length > 0) {
        query.interests = { $in: filters.interests.map(i => new RegExp(i, 'i')) };
    }
    if (filters.hobbies && filters.hobbies.length > 0) {
        query.hobbies = { $in: filters.hobbies.map(h => new RegExp(h, 'i')) };
    }
    if (filters.vibeTags && filters.vibeTags.length > 0) {
        query.vibeTags = { $in: filters.vibeTags.map(v => new RegExp(v, 'i')) };
    }
    if (filters.relationshipGoals && filters.relationshipGoals !== 'any') {
        query.relationshipGoals = filters.relationshipGoals;
    }
    if (filters.minTrustScore) query.trustScore = { $gte: parseInt(filters.minTrustScore) };
    if (filters.verifiedOnly) query.isVerified = true;
    if (filters.onlineRecently) {
        // Mock online status - in real app, you'd check last activity
        query.lastLogin = { $gte: new Date(Date.now() - 2 * 60 * 60 * 1000) }; // Last 2 hours
    }

    // Fetch potential users - Limit to 100 candidates to avoid huge memory/CPU usage
    const limit = parseInt(filters.limit) || 100;
    const potentialUsers = await User.find(query)
        .select('firstName lastName age gender interests hobbies bio profilePicture profilePictures relationshipGoals year semester isIncognito incognitoAlias incognitoAvatar trustScore vibeTags favoriteGenres favoriteArtists favoriteTracks musicProfileUrl')
        .limit(Math.min(limit * 5, 200)); // Fetch a buffer for scoring/sorting

    // Score and Sort
    const scoredMatches = potentialUsers.map(targetUser => {
        const { score, commonInterests, commonHobbies, commonGenres, commonArtists, musicScore } = calculateMatchScore(currentUser, targetUser);
        
        // If searching, boost score for search matches and include all results
        let finalScore = score;
        if (filters.name || filters.interests || filters.hobbies || filters.vibeTags) {
            // ... (rest of search scoring logic)
        }

        let displayData = targetUser.toObject();

        // Apply Incognito Sanitize logic for the discovery feed
        if (targetUser.isIncognito) {
            displayData.firstName = targetUser.incognitoAlias || 'Anonymous Student';
            displayData.lastName = '';
            displayData.profilePicture = targetUser.incognitoAvatar || '🕵️‍♂️';
        }

        return {
            profile: displayData,
            score: Math.min(100, finalScore), // Cap at 100
            commonInterests,
            commonHobbies,
            commonGenres,
            commonArtists,
            musicScore
        };
    });

    // Sort by descending score
    scoredMatches.sort((a, b) => b.score - a.score);

    return scoredMatches;
};

module.exports = { getSuggestedMatches };
