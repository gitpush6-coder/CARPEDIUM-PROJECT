import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from '../config/environment.js';

let listenersRegistered = false;
let connectionPromise = null;

function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.log(`MongoDB connection established (db=${mongoose.connection.name || 'unknown'})`);
  });

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    connectionPromise = null;
    console.warn('MongoDB disconnected');
  });
}

async function openMongoConnection() {
  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    return { connected: true, database: mongoose.connection.name };
  } catch (error) {
    if (error.message?.includes('querySrv') && env.mongoUri.startsWith('mongodb+srv://')) {
      try {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        await mongoose.connect(env.mongoUri, {
          serverSelectionTimeoutMS: 5000,
        });
        return { connected: true, database: mongoose.connection.name };
      } catch (retryError) {
        return { connected: false, reason: retryError.message };
      }
    }
    return { connected: false, reason: error.message };
  }
}

export async function connectDatabase() {
  if (!env.mongoUri || !env.mongoUri.trim()) {
    return { connected: false, reason: 'MONGODB_URI is not configured' };
  }

  if (env.mongoUri.includes('<PASSWORD>')) {
    return {
      connected: false,
      reason: 'MONGODB_URI contains an unreplaced <PASSWORD> placeholder in server/.env',
    };
  }

  if (mongoose.connection.readyState === 1) {
    return { connected: true, database: mongoose.connection.name };
  }

  registerConnectionListeners();

  if (!connectionPromise) {
    connectionPromise = openMongoConnection().then((result) => {
      if (!result.connected) {
        connectionPromise = null;
      }
      return result;
    });
  }

  return connectionPromise;
}

export async function disconnectDatabase() {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

export function getDatabaseStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'disconnected';
}
