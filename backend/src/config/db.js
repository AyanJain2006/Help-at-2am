const mongoose = require("mongoose");

let isConnected = false;

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("MONGODB_URI must be configured in production.");
    }

    console.warn(
      "MONGODB_URI is not set in .env. Running with in-memory fallback."
    );
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log("MongoDB connected:", mongoose.connection.host);
    return true;
  } catch (error) {
    isConnected = false;
    console.error("MongoDB connection failed:", error.message);
    if (process.env.NODE_ENV === "production") {
      throw error;
    }

    console.warn(
      "Continuing with in-memory fallback until MongoDB is reachable."
    );
    return false;
  }
}

function isDBConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isDBConnected };
