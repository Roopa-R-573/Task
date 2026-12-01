const mongoose = require("mongoose");

let memoryFallback = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MONGODB_URI is missing. API is running without database connection.");
    console.warn("Using the built-in memory store for local development.");
    memoryFallback = true;
    return;
  }
  try {
    await mongoose.connect(uri);
    memoryFallback = false;
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

connectDB.isMemoryFallback = () => memoryFallback;
module.exports = connectDB;
