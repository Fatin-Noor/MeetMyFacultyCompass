import dns from 'node:dns';
import mongoose from 'mongoose';

dns.setServers(['8.8.8.8', '8.8.4.4']);

export async function connectDB() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGO_URI is missing. Check your .env file.');
  }

  try {
    await mongoose.connect(uri, {
      tls: true,
      family: 4,
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 10000,
    });

    console.log(
      `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`
    );
  } catch (error) {
    console.error('MongoDB connection failed:', error);
    throw error;
  }
}