const mongoose = require('mongoose');
const app = require('../src/app');

let cachedConnection = null;

const connectDB = async () => {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  cachedConnection = mongoose.connect(uri);
  await cachedConnection;
  return cachedConnection;
};

module.exports = async (req, res) => {
  await connectDB();
  return app(req, res);
};
