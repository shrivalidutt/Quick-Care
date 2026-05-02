const jwt = require('jsonwebtoken');

let io;

const initializeSocket = (server) => {
  const { Server } = require('socket.io');

  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Authentication middleware for Socket.IO
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.userId = decoded.id;
        socket.userRole = decoded.role;
      } catch {
        // Allow connection without auth (public map view)
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id} (user: ${socket.userId || 'anonymous'})`);

    // Join issue room for live updates
    socket.on('issue:subscribe', (issueId) => {
      socket.join(`issue:${issueId}`);
      console.log(`📌 Socket ${socket.id} subscribed to issue:${issueId}`);
    });

    // Leave issue room
    socket.on('issue:unsubscribe', (issueId) => {
      socket.leave(`issue:${issueId}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized');
  }
  return io;
};

module.exports = { initializeSocket, getIO };
