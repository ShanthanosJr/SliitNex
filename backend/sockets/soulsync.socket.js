const jwt = require('jsonwebtoken');
const User = require('../models/User');

const setupSoulSyncSockets = (io) => {
    // Middleware to validate JWT on handshake
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth.token;
            if (!token) return next(new Error('Authentication Error: Token missing'));

            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_here');
            const user = await User.findById(decoded.id).select('-password');
            if (!user) return next(new Error('Authentication Error: User not found'));

            socket.user = user;
            next();
        } catch (err) {
            next(new Error('Authentication Error: Invalid token'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`Soul-Sync Module: Secure connection established with User ${socket.user._id}`);

        // Let the user join a personal room based on their ID to receive direct emits
        socket.join(socket.user._id.toString());

        socket.on('join_conversation', (conversationId) => {
            if (!conversationId) return;
            socket.join(conversationId);
            console.log(`User ${socket.user._id} joined conversation ${conversationId}`);
        });

        socket.on('typing', ({ conversationId, isTyping }) => {
            if (!conversationId) return;
            socket.to(conversationId).emit('participant_typing', { userId: socket.user._id, isTyping });
        });

        socket.on('disconnect', () => {
            console.log(`User ${socket.user._id} disconnected`);
        });
    });
};

module.exports = setupSoulSyncSockets;
