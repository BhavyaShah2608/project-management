const { Server } = require('socket.io');
const AuditLog = require('../models/AuditLog');
const User = require('../models/User');

let io = null;

const initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log(`Socket client connected: ${socket.id}`);

        socket.on('disconnect', () => {
            console.log(`Socket client disconnected: ${socket.id}`);
        });
    });

    return io;
};

const getIO = () => {
    return io;
};

const logActivity = async (userId, action, details) => {
    try {
        let userName = 'System';
        let userEmail = 'system@workspace.com';

        if (userId) {
            const user = await User.findById(userId);
            if (user) {
                userName = user.name;
                userEmail = user.email;
            }
        }

        const log = await AuditLog.create({
            user: userId || null,
            userName,
            userEmail,
            action,
            details
        });

        if (io) {
            io.emit('audit-log', log);
        }

        return log;
    } catch (error) {
        console.error('Error logging activity:', error.message);
    }
};

module.exports = {
    initSocket,
    getIO,
    logActivity
};
