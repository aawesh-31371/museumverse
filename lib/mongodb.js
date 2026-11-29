import mongoose from "mongoose";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/museumverse";
let cached = global._mongoose || (global._mongoose = { conn: null, promise: null });

export async function connectDB() {
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (cached.conn) return cached.conn;
  cached.promise ||= mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
  return cached.conn;
}
