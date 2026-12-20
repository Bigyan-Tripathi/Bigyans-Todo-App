const mongoose = require('mongoose');

// Connects to the dedicated Week 8 database inside the existing bigyans-mongodb container.
const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bigyans_todo_app';
  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}:${conn.connection.port} (database: ${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
