import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config({ path: "../../.env" });

const createManager = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const email = "jensikachhadiya4@gmail.com";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("Manager account already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash("jensi123", 12);

    const manager = await User.create({
      name: "Project Manager",
      email,
      password: hashedPassword,
      role: "manager",
    });

    console.log("Manager created successfully:", manager.email);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createManager();
