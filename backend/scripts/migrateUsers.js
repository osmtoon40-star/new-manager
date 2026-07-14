const User = require('../models/User');

const migrateUsers = async () => {
  try {
    const result = await User.updateMany(
      { $or: [{ role: { $exists: false } }, { status: { $exists: false } }] },
      { $set: { role: 'member', status: 'active' } }
    );
    if (result.modifiedCount > 0) {
      console.log(`[migrateUsers] Updated ${result.modifiedCount} existing user(s) with role=member, status=active`);
    } else {
      console.log('[migrateUsers] All users already have role and status fields.');
    }
  } catch (err) {
    console.error('[migrateUsers] Migration failed:', err.message);
  }
};

module.exports = { migrateUsers };