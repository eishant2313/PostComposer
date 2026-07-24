import mongoose from 'mongoose';

/**
 * Establishes a connection to MongoDB using the URI from environment
 * variables. Exits the process on failure so the app never runs against
 * a broken DB connection.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`[db] MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[db] Connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
