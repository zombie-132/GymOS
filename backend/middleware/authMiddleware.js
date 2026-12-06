import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../models/User.js";
import Gym from "../models/Gym.js";

const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_SECRET,
        {
          algorithms: ["HS256"],
          issuer: "gymos",
          audience: "gymos-users",
        }
      );
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session",
      });
    }

    // Validate token payload

    if (
      !decoded.userId ||
      !mongoose.isValidObjectId(decoded.userId) ||
      !Number.isInteger(decoded.tokenVersion)
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid session. Please login again.",
      });
    }

    // Find authenticated user

    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Account unavailable",
      });
    }

    // Verify session version

    if (
      decoded.tokenVersion !== (user.tokenVersion ?? 0)
    ) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again.",
      });
    }

    // Verify gym account

    if (user.role !== "super_admin") {
      const gym = await Gym.findOne({
        _id: user.gymId,
        isActive: true,
      });

      if (!gym) {
        return res.status(403).json({
          success: false,
          message: "Gym account is unavailable",
        });
      }
    }

    req.user = user;
    req.gymId = user.gymId;

    next();

  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export default protect;