const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { configureCloudinary } = require('./config/cloudinary');
const { createApp } = require('./app');
const { seedTemplates } = require('./utils/seedTemplates');

const startServer = async () => {
  configureCloudinary();

  try {
    await connectDB();
  } catch (err) {
    console.error('[db] Initial MongoDB connection failed:', err.message);
    console.error('[db] Check MONGO_URI in backend/.env (Atlas cluster URI or local mongodb://127.0.0.1:27017/portfoliopilot).');
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected. Attempting automatic reconnection...');
  });
  mongoose.connection.on('reconnected', () => {
    console.log('[db] MongoDB reconnected.');
  });
  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB error:', err.message);
  });

  try {
    await seedTemplates();
  } catch (err) {
    console.warn('[templates] Seeding warning:', err.message);
  }

  const app = createApp();
  const port = Number(process.env.PORT) || 5000;

  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`[server] PortfolioPilot API listening on http://0.0.0.0:${port}`);
    console.log(`[server] Health check: http://localhost:${port}/api/health`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[server] Port ${port} is already in use.`);
    } else {
      console.error('[server] Server error:', err);
    }
    process.exit(1);
  });

  const shutdown = async (signal) => {
    console.log(`[server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 8000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer();
