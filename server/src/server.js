import app from './app.js';
import { env, validateStartupConfig } from './config/environment.js';
import { connectDatabase, disconnectDatabase } from './database/connection.js';

let httpServer = null;
let isStarting = false;
let isShuttingDown = false;

async function startServer() {
  if (isStarting || httpServer) {
    return;
  }
  isStarting = true;

  try {
    validateStartupConfig();
    const dbResult = await connectDatabase();
    if (!dbResult.connected) {
      if (env.nodeEnv === 'production') {
        throw new Error(`MongoDB connection required in production: ${dbResult.reason}`);
      }
      console.warn(`MongoDB not connected: ${dbResult.reason}`);
    }

    httpServer = app.listen(env.port, () => {
      console.log(`CARPE DIEM API server listening on port ${env.port} (${env.nodeEnv})`);
    });

    httpServer.on('error', async (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(
          `Port ${env.port} is already in use. Stop the existing process using port ${env.port} and retry.`
        );
      } else {
        console.error('HTTP server error:', error.message);
      }
      httpServer = null;
      await disconnectDatabase();
      process.exit(1);
    });
  } finally {
    isStarting = false;
  }
}

async function gracefulShutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\nReceived ${signal}. Starting graceful shutdown...`);
  try {
    if (httpServer) {
      const serverToClose = httpServer;
      httpServer = null;
      await new Promise((resolve) => {
        serverToClose.close(resolve);
        serverToClose.closeAllConnections?.();
      });
      console.log('HTTP server closed');
    }
    await disconnectDatabase();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error during graceful shutdown:', error.message);
    process.exit(1);
  }
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.once('SIGUSR2', () => gracefulShutdown('SIGUSR2'));

startServer();
