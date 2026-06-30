import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';

dotenv.config();

let memoryServer: MongoMemoryServer | null = null;

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI as string;
    const useMemory = process.env.USE_MEMORY_DB === 'true';

    if (useMemory) {
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri('photoshare');
      console.log('Using in-memory MongoDB (data resets on server restart)');
    } else {
      console.log(`Connecting to MongoDB at ${uri}`);
    }

    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    if (process.env.USE_MEMORY_DB !== 'true') {
      console.error('Start local MongoDB with: docker compose up -d');
    }
    process.exit(1);
  }
};

export default connectDB;
