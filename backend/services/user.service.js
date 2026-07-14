const User = require('../models/User');

const findByEmail = async (email) => User.findOne({ workEmail: email });

module.exports = { findByEmail };
