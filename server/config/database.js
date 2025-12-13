import mongoose from 'mongoose';
import dotenv from 'dotenv';
import initSuperAdmin from '../utils/initSuperAdmin.js';

dotenv.config();

const connectDB = async (retries = 5, delay = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

      // Initialize Super Admin after successful connection
      await initSuperAdmin();

      // Event listeners for runtime
      mongoose.connection.on('error', (err) => {
        console.error('❌ MongoDB connection error:', err.message);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('⚠️ MongoDB disconnected. Attempting to reconnect...');
      });

      mongoose.connection.on('reconnected', () => {
        console.log('✅ MongoDB reconnected');
        // Re-initialize admin on reconnect
        initSuperAdmin().catch(err => {
          console.error('Error re-initializing admin:', err.message);
        });
      });

      return conn;

    } catch (err) {
      console.error(`❌ MongoDB Connection Error (Attempt ${attempt}/${retries}):`, err.message);

      // If authentication fails, no point in retrying
      if (err.message && err.message.toLowerCase().includes('authentication')) {
        console.error('🚫 Authentication failed! Check your username/password and database access.');
        process.exit(1);
      }

      if (attempt < retries) {
        console.log(`⏳ Retrying connection in ${delay / 1000}s...`);
        await new Promise(res => setTimeout(res, delay));
      } else {
        console.error('🚨 Could not connect to MongoDB after multiple attempts.');
        process.exit(1);
      }
    }
  }
};

export default connectDB;
