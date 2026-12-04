import mongoose from "mongoose";
import { ApiError } from "./api/responses";

const globalForMongoose = globalThis;

if (!globalForMongoose.mongooseConnectionCache) {
  globalForMongoose.mongooseConnectionCache = {
    connection: null,
    promise: null,
  };
}

const cache = globalForMongoose.mongooseConnectionCache;

export default async function connectDB() {
  if (cache.connection) return cache.connection;

  const uri = process.env.MONGODB_URI;
  if (!uri || uri === "your_mongodb_connection_string") {
    throw new ApiError(
      "MongoDB is not configured. Set MONGODB_URI in .env.local.",
      503,
    );
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, { bufferCommands: false })
      .then((connection) => connection)
      .catch((error) => {
        cache.promise = null;
        console.error("MongoDB connection failed.", error);
        throw new ApiError("Database is currently unavailable.", 503);
      });
  }

  cache.connection = await cache.promise;
  return cache.connection;
}
