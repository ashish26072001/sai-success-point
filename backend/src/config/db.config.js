import mongoose from "mongoose";

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is missing. Set it in the project-root .env file.");
  }

  await mongoose.connect(uri);
  console.log("MongoDB connected");
};

export default connectDB;
