require('dotenv').config();
// eslint-disable-next-line no-console
console.log('✓ Environment Loaded');

// Fix DNS resolution for MongoDB Atlas SRV lookups on Windows
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const xss = require('xss-clean');
const mongoSanitize = require('express-mongo-sanitize');
const { connectDB } = require('./config/db');
const { initCloudinary } = require('./config/cloudinary');
const authRoutes = require('./routes/auth.routes');
const taskRoutes = require('./routes/task.routes');
const { errorHandler } = require('./middleware/error.middleware');
const { migrateUsers } = require('./scripts/migrateUsers');

const app = express();

const DEFAULT_PORT = 3000;
const FALLBACK_PORT = 3001;

const startApp = async () => {
  // Ensure environment loaded
  // eslint-disable-next-line no-console
  console.log('Environment:', process.env.NODE_ENV || 'development');

  // Connect services before mounting routes
  await connectDB();
  initCloudinary();

  // Auto-migrate existing users that lack role/status fields
  await migrateUsers();

  // Middleware
  app.use(helmet());
  app.use(xss());
  app.use(mongoSanitize());
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(morgan('dev'));

  // Allow liberal CORS in development to support hot-reloaded frontend on different ports
  const corsOptions = process.env.NODE_ENV === 'development'
    ? { origin: true, credentials: true }
    : { origin: process.env.CLIENT_URL || '*', credentials: true };
  app.use(cors(corsOptions));

  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
  app.use(limiter);

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/tasks', taskRoutes);

  // Health check
  app.get('/api/health', (req, res) => res.json({ success: true, message: 'OK' }));

  // Error handler
  app.use(errorHandler);

  // Socket.IO — real-time notifications (e.g., forced logout on block)
  const http = require('http');
  const { Server } = require('socket.io');

  const io = new Server({ cors: { origin: true, credentials: true } });
  app.set('io', io);

  io.on('connection', (socket) => {
    console.log('[socket.io] Client connected:', socket.id);
    socket.on('register', (userId) => {
      if (userId) socket.join(userId);
    });
    socket.on('disconnect', () => {
      console.log('[socket.io] Client disconnected:', socket.id);
    });
  });

  const startServerOn = (port) => {
    return new Promise((resolve, reject) => {
      const server = http.createServer(app);
      io.attach(server);
      server.on('error', (err) => reject(err));
      server.listen(port, () => resolve(port));
    });
  };

  try {
    let portToUse = DEFAULT_PORT;
    try {
      portToUse = await startServerOn(DEFAULT_PORT);
    } catch (err) {
      // If default port busy, try fallback port
      // eslint-disable-next-line no-console
      console.warn(`Port ${DEFAULT_PORT} unavailable: ${err.code || err}. Trying fallback ${FALLBACK_PORT}`);
      portToUse = await startServerOn(FALLBACK_PORT);
    }
    // eslint-disable-next-line no-console
    console.log(`✓ Server Running on Port ${portToUse}`);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

startApp();
