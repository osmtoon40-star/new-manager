require('dotenv').config();
const { connectDB } = require('../config/db');
const mongoose = require('mongoose');

(async () => {
  try {
    await connectDB();
    const db = mongoose.connection.db;
    const indexes = await db.collection('users').indexes();
    console.log('Current indexes:', indexes.map((i) => i.name));
    const hasEmailIndex = indexes.some((i) => i.name === 'email_1');
    if (hasEmailIndex) {
      await db.collection('users').dropIndex('email_1');
      console.log('Dropped index email_1');
    } else {
      console.log('No email_1 index found');
    }
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error dropping index:', err);
    process.exit(1);
  }
})();