import mongoose from 'mongoose';
import dotenv from 'dotenv';
import initSuperAdmin from '../utils/initSuperAdmin.js';

dotenv.config();

const connectDB = async (retries = 3, delay = 3000) => {
  const uris = [
    process.env.MONGODB_URI,
    'mongodb://localhost:27017/shreejiproperty', // local fallback
  ].filter(Boolean);

  for (const uri of uris) {
    const isLocal = uri.includes('localhost');
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`🔗 Connecting to MongoDB${isLocal ? ' (local)' : ' (Atlas)'}... (Attempt ${attempt}/${retries})`);
        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 8000,
          socketTimeoutMS: 30000,
          maxPoolSize: 10,
        });

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

        // Initialize Super Admin after successful connection
        await initSuperAdmin().catch(err => {
          console.warn('⚠️ initSuperAdmin warning:', err.message);
        });

        mongoose.connection.on('error', (err) => {
          console.error('❌ MongoDB connection error:', err.message);
        });

        mongoose.connection.on('disconnected', () => {
          console.warn('⚠️ MongoDB disconnected.');
        });

        mongoose.connection.on('reconnected', () => {
          console.log('✅ MongoDB reconnected');
        });

        return conn;

      } catch (err) {
        console.error(`❌ MongoDB Connection Error (Attempt ${attempt}/${retries}):`, err.message);

        if (err.message && err.message.toLowerCase().includes('authentication')) {
          console.error('🚫 Authentication failed! Check your username/password.');
          break; // Don't retry on auth failure, try next URI
        }

        if (attempt < retries) {
          console.log(`⏳ Retrying in ${delay / 1000}s...`);
          await new Promise(res => setTimeout(res, delay));
        }
      }
    }
    console.log(`⚠️ Could not connect to ${isLocal ? 'local' : 'Atlas'} MongoDB, trying next option...`);
  }

  // All connection attempts failed — server continues without DB
  console.error('🚨 Warning: Could not connect to any MongoDB instance.');
  console.error('   The server will start but API calls requiring DB will fail.');
  console.error('   Fix options:');
  console.error('   1. Atlas: Go to cloud.mongodb.com → Network Access → Allow 0.0.0.0/0');
  console.error('   2. Local: Install MongoDB locally (https://www.mongodb.com/try/download/community)');

};

export default connectDB;
