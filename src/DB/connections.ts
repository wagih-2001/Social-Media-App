import mongoose from 'mongoose';

import { env } from '../config/config.service';

const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGO_URI, {
      dbName: 'Social_Media_App',
      serverSelectionTimeoutMS: 5000
    });

    console.log('MongoDB connected');
  } catch (error) {
    console.error(`MongoDB connection error: ${(error as Error).message}`);

    throw error;
  }
};

export default connectDB;
