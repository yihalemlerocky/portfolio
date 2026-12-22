import mongoose from 'mongoose';
import env from './env.js';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connects to MongoDB using Mongoose and registers connection lifecycle logs.
 * @param {string} [uri] - Optional MongoDB URI override (useful for tests).
 */
export async function connectDatabase(uri = env.MONGODB_URI) {
  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

/**
 * Gracefully closes the active MongoDB connection.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Returns the current human-readable MongoDB connection status.
 */
export function getDatabaseStatus() {
  const state = mongoose.connection.readyState;
  return {
    state: READY_STATES[state] || 'unknown',
    connected: state === 1,
    databaseName: mongoose.connection.name || null,
  };
}
