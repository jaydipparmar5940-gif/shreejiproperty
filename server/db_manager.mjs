import { MongoClient } from 'mongodb';

const uri = 'mongodb+srv://jaydipparmar5940_db_user:myaaHnTIM1j1f8tC@shreeji.j5brc9b.mongodb.net/shreejiproperty?retryWrites=true&w=majority&appName=shreeji';

const client = new MongoClient(uri, { 
  serverSelectionTimeoutMS: 20000,
  connectTimeoutMS: 20000,
  socketTimeoutMS: 20000
});

try {
  console.log('Connecting to MongoDB Atlas...');
  await client.connect();
  await client.db('admin').command({ ping: 1 });
  const db = client.db('shreejiproperty');
  console.log('Connected to:', db.databaseName);

  const cols = await db.listCollections().toArray();
  console.log('\nCollections & Document Counts:');
  for (const col of cols) {
    const count = await db.collection(col.name).countDocuments();
    console.log(`  ${col.name} = ${count} docs`);
  }

  const admins = await db.collection('admins').find({}).project({ password: 0 }).toArray();
  console.log(`\nAdmins (${admins.length}):`);
  admins.forEach(a => console.log(`  - ${a.name} | ${a.email} | role: ${a.role} | active: ${a.isActive}`));

  const listings = await db.collection('propertylistings').find({}).toArray();
  console.log(`\nProperty Listings (${listings.length}):`);
  listings.slice(0, 10).forEach(l => {
    const loc = [l.location?.taluka, l.location?.district].filter(Boolean).join(', ');
    console.log(`  - [${l.listingId}] ${l.propertyType} | ${loc} | status: ${l.status} | verified: ${l.verification?.status}`);
  });

  const inquiries = await db.collection('inquiries').find({}).toArray();
  console.log(`\nInquiries (${inquiries.length}):`);
  inquiries.slice(0, 5).forEach(i => console.log(`  - ${i.name} | ${i.phone} | status: ${i.status}`));

  const users = await db.collection('users').find({}).project({ password: 0 }).toArray();
  console.log(`\nUsers (${users.length}):`);
  users.slice(0, 5).forEach(u => console.log(`  - ${u.name || u.email} | ${u.email}`));

  const agents = await db.collection('agents').find({}).project({ password: 0 }).toArray();
  console.log(`\nAgents (${agents.length}):`);
  agents.slice(0, 5).forEach(a => console.log(`  - ${a.name} | ${a.email} | status: ${a.status}`));

} catch (err) {
  console.error('Error:', err.message);
  console.error('Code:', err.code);
} finally {
  await client.close();
  console.log('\nDisconnected.');
}
