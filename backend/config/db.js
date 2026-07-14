const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    // eslint-disable-next-line no-console
    console.error('MONGODB_URI not set in environment');
    process.exit(1);
  }

  try {
    // eslint-disable-next-line no-console
    console.log('MongoDB: attempting connection using provided URI');
    await mongoose.connect(uri);
    // eslint-disable-next-line no-console
    console.log('✓ MongoDB Connected Successfully');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('MongoDB connection error:', err && (err.stack || err));
    process.exit(1);
  }
};

module.exports = { connectDB };
