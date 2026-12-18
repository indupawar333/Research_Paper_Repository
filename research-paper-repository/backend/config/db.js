const mongoose = require('mongoose');

module.exports = async function connectDB() {
  if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    throw new Error('Set MONGODB_URI and JWT_SECRET in backend/.env');
  }
  await mongoose.connect(process.env.MONGODB_URI, { dbName: 'research_repository' });
  console.log('MongoDB Atlas connected: research_repository');
};
