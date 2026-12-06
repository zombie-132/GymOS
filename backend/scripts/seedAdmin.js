import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Gym from "../models/Gym.js";
import User from "../models/User.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    const adminEmail = process.env.SEED_ADMIN_EMAIL;
    const adminPassword = process.env.SEED_ADMIN_PASSWORD;

    const ownerEmail = process.env.SEED_OWNER_EMAIL;
    const ownerPassword = process.env.SEED_OWNER_PASSWORD;

    // Validate environment variables
    if (
      !adminEmail ||
      !adminPassword ||
      !ownerEmail ||
      !ownerPassword
    ) {
      throw new Error("Missing seed credentials in .env");
    }

    if (
      adminPassword.length < 12 ||
      ownerPassword.length < 12 ||
      Buffer.byteLength(adminPassword, "utf8") > 72 ||
      Buffer.byteLength(ownerPassword, "utf8") > 72 ||
      adminPassword === ownerPassword
    ) {
      throw new Error("Use different, strong passwords");
    }

    if (adminEmail.toLowerCase() === ownerEmail.toLowerCase()) {
      throw new Error("Admin and owner emails must be different");
    }

    await connectDB();

    // Create demo gym
    let gym = await Gym.findOne({
      slug: "optimum-health-gym",
    });

    if (!gym) {
      gym = await Gym.create({
        name: "Optimum Health Gym",
        slug: "optimum-health-gym",
        email: "optimumhealth143@gmail.com",
        phone: "9584098143",
        address: "Vishnupuri Colony, Bhawarkua, Indore",
        primaryColor: "#a3e635",
        isActive: true,
      });

      console.log("Demo gym created");
    } else {
      console.log("Gym already exists");
    }

    // Create super admin
    const existingAdmin = await User.findOne({
      email: adminEmail.toLowerCase(),
    });

    if (!existingAdmin) {
      await User.create({
        name: "GymOS Admin",
        email: adminEmail,
        password: adminPassword,
        role: "super_admin",
        isActive: true,
      });

      console.log("Super Admin created");
    } else {
      console.log("Admin email already exists; skipped");
    }

    // Create gym owner
    const existingOwner = await User.findOne({
      email: ownerEmail.toLowerCase(),
    });

    if (!existingOwner) {
      await User.create({
        gymId: gym._id,
        name: "Demo Gym Owner",
        email: ownerEmail,
        password: ownerPassword,
        role: "owner",
        isActive: true,
      });

      console.log("Demo Gym Owner created");
    } else {
      console.log("Owner email already exists; skipped");
    }

    console.log("Database seeding completed");

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();