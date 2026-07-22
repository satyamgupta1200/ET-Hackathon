import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDB() {
  const attempts = 5;
  let delay = 1000; // start with 1 second

  for (let i = 1; i <= attempts; i++) {
    try {
      console.log(`Connecting to MongoDB (Attempt ${i}/${attempts}) at ${env.MONGO_URI}...`);
      await mongoose.connect(env.MONGO_URI);
      console.log("✅ MongoDB connected successfully.");
      return;
    } catch (err) {
      console.error(`❌ MongoDB connection attempt ${i} failed:`, err instanceof Error ? err.message : err);
      if (i === attempts) {
        console.error("Critical: Could not connect to MongoDB after 5 attempts. Exiting...");
        process.exit(1);
      }
      console.log(`Retrying in ${delay}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
      delay *= 2; // exponential backoff
    }
  }
}
