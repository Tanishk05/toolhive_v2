import mongoose from 'mongoose';
import { logger } from '@/lib/observability/logger';

// Define the cached connection type
interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Extend NodeJS global object to include our cache
declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
    };

    // Fallback to dummy URI for build times where process.env might be empty
    const uri = process.env.DATABASE_URL || 'mongodb://localhost:27017/toolhive_placeholder';

    cached.promise = mongoose
      .connect(uri, opts)
      .then((mongooseInstance) => {
        logger.info('Connected to MongoDB');
        return mongooseInstance;
      })
      .catch((err) => {
        logger.error('MongoDB connection error:', err);
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
