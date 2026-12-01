const mongoose = require("mongoose");

let memoryFallback = false;
let connectionPromise;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn("MONGODB_URI is missing. API is running without database connection.");
    console.warn("Using the in-memory task store. Data may be lost when the process restarts.");
    memoryFallback = true;
    return;
  }
  if (mongoose.connection.readyState === 1) return;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri)
      .then(() => {
        memoryFallback = false;
        console.log("MongoDB connected");
      })
      .catch((error) => {
        connectionPromise = null;
        console.error("MongoDB connection failed:", error.message);
        throw error;
      });
  }
  await connectionPromise;
}

connectDB.isMemoryFallback = () => memoryFallback;
module.exports = connectDB;
