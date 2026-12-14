
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const makeAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (!adminEmail) {
      throw new Error("ADMIN_EMAIL is missing from your .env file.");
    }

    await connectDB();

    const user = await User.findOneAndUpdate(
      { email: adminEmail },
      { $set: { role: "admin" } },
      { new: true, runValidators: true }
    );

    if (!user) {
      console.log("No account found with that email.");
      console.log("Please register the administrator account first.");
      return;
    }

    console.log("Administrator privileges assigned successfully!");
    console.log({
      fullName: user.fullName,
      email: user.email,
      role: user.role
    });

  } catch (error) {
    console.error("Admin assignment failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

makeAdmin();
