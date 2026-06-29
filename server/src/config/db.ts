import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';

dotenv.config();

let memoryServer: MongoMemoryServer | null = null;

const connectDB = async () => {
  try {
    let uri = process.env.MONGO_URI as string;

    if (process.env.USE_MEMORY_DB === 'true') {
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri('photoshare');
      console.log('Using in-memory MongoDB for dev');
    }

    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

export default connectDB;
