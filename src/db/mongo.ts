import mongoose from 'mongoose';

let connectionPromise: Promise<typeof mongoose> | null = null;
let listenersAttached = false;

export async function connectMongo(): Promise<boolean> {
  const uri = (process.env.MONGODB_URI || '').trim();
  if (!uri) {
    return false;
  }

  if (Number(mongoose.connection.readyState) === 1) {
    return true;
  }

  if (!listenersAttached) {
    listenersAttached = true;
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message);
    });
  }

  try {
    if (!connectionPromise) {
      connectionPromise = mongoose.connect(uri, {
        serverSelectionTimeoutMS: 3000,
      });
    }
    await connectionPromise;
    return Number(mongoose.connection.readyState) === 1;
  } catch (error) {
    connectionPromise = null;
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('MongoDB initial connection failed:', message);
    return false;
  }
}

export function isMongoConnected(): boolean {
  return Number(mongoose.connection.readyState) === 1;
}

export function getMongoStatus() {
  const uriConfigured = Boolean((process.env.MONGODB_URI || '').trim());
  if (!uriConfigured) {
    return {
      status: 'NOT_CONFIGURED',
      provider: 'MongoDB',
    };
  }

  return {
    status: Number(mongoose.connection.readyState) === 1 ? 'CONNECTED' : 'DISCONNECTED',
    provider: 'MongoDB',
  };
}
