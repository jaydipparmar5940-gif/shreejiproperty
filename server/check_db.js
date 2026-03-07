import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables manually
dotenv.config({ path: './.env.production' });
const uri = process.env.MONGODB_URI || 'mongodb+srv://jaydipparmar5940_db_user:myaaHnTIM1j1f8tC@shreeji.j5brc9b.mongodb.net/shreejiproperty?retryWrites=true&w=majority&appName=shreeji';

async function checkDB() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(uri);
    console.log('Connected!');
    
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    console.log('\n--- Collections & Document Counts ---');
    if (collections.length === 0) {
      console.log('No collections found in this database.');
    }
    
    for (const c of collections) {
      const count = await db.collection(c.name).countDocuments();
      console.log(`- ${c.name}: ${count} documents`);
    }
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected.');
  }
}

checkDB();
