import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import cron from 'node-cron';

import { config } from './config/index.js';
import routes from './routes/index.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { riskEngine } from './services/riskEngine.js';
import { disciplineEngine } from './services/disciplineEngine.js';
import { scannerService } from './services/scannerService.js';
import { logger } from './utils/logger.js';

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: config.frontendUrl,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

global.io = io;

app.use(helmet({
  contentSecurityPolicy: false,
}));

app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api', apiLimiter);
app.use('/api', routes);

app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: config.nodeEnv === 'development' ? err.message : 'Internal server error',
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

io.on('connection', (socket) => {
  logger.info(`Socket connected: ${socket.id}`);

  socket.on('join', (userId) => {
    socket.join(userId);
    logger.info(`User ${userId} joined room`);
  });

  socket.on('leave', (userId) => {
    socket.leave(userId);
    logger.info(`User ${userId} left room`);
  });

  socket.on('subscribeOptionChain', (data) => {
    socket.join(`optionchain_${data.symbol}`);
  });

  socket.on('unsubscribeOptionChain', (data) => {
    socket.leave(`optionchain_${data.symbol}`);
  });

  socket.on('disconnect', () => {
    logger.info(`Socket disconnected: ${socket.id}`);
  });
});

cron.schedule('0 0 * * *', async () => {
  logger.info('Running daily discipline block reset...');
  await disciplineEngine.resetDailyBlocks();
}, {
  timezone: 'Asia/Kolkata',
});

cron.schedule('15 9 * * 1-5', async () => {
  logger.info('Market opening - initializing scanners...');
  await scannerService.initialize();
}, {
  timezone: 'Asia/Kolkata',
});

const startServer = async () => {
  try {
    await scannerService.initialize();
    
    riskEngine.startMonitoring(io);
    
    httpServer.listen(config.port, () => {
      logger.info(`🚀 TradeShield Server running on port ${config.port}`);
      logger.info(`📊 Environment: ${config.nodeEnv}`);
      logger.info(`🔗 Frontend URL: ${config.frontendUrl}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  httpServer.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled rejection:', reason);
});

startServer();

export default app;
