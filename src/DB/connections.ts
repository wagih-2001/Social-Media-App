import mongoose from 'mongoose';
import { env } from '../config/config.service';

const connectDB = async (): Promise<void> => {
  try {
    const connection = await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000 // Set a timeout for server selection
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.error(`MongoDB connection error: ${(error as Error).message}`);
    throw error;
  }
};

export default connectDB;
