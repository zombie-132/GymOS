import User from "../models/User.js";
import Gym from "../models/Gym.js";
import generateToken from "../utils/generateToken.js";

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
});

// Login

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Input validation

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      email.length > 254 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and password are required",
      });
    }

    // Find user

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    // Verify credentials

    if (
      !user ||
      !user.isActive ||
      !(await user.comparePassword(password))
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Verify gym status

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

    // Update last login

    user.lastLogin = new Date();
    await user.save();

    // Generate JWT with token version

    const token = generateToken(
      user._id,
      user.tokenVersion ?? 0
    );

    // Store JWT in HTTP-only cookie

    res.cookie("token", token, {
      ...getCookieOptions(),
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        gymId: user.gymId,
      },
    });

  } catch (error) {
    next(error);
  }
};

// Logout

export const logout = (req, res) => {
  res.clearCookie("token", getCookieOptions());

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

// Get current user

export const getMe = (req, res) => {
  res.set("Cache-Control", "no-store");

  return res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      gymId: req.user.gymId,
      lastLogin: req.user.lastLogin,
    },
  });
};

// Change password

export const changePassword = async (req, res, next) => {
  try {
    const {
      currentPassword,
      newPassword,
    } = req.body;

    // Validate current password

    if (
      typeof currentPassword !== "string" ||
      !currentPassword ||
      Buffer.byteLength(currentPassword, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password is required",
      });
    }

    // Validate new password

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      Buffer.byteLength(newPassword, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message:
          "New password must contain at least 8 characters and must not exceed 72 bytes",
      });
    }

    if (!newPassword.trim()) {
      return res.status(400).json({
        success: false,
        message: "Password cannot contain only spaces",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message:
          "New password must be different from current password",
      });
    }

    // Find authenticated user

    const user = await User.findById(
      req.user._id
    ).select("+password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Account unavailable",
      });
    }

    // Verify current password

    const isMatch = await user.comparePassword(
      currentPassword
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Update password

    user.password = newPassword;

    // User model automatically hashes the password
    // and increments tokenVersion

    await user.save();

    // Clear current session

    res.clearCookie(
      "token",
      getCookieOptions()
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json({
      success: true,
      message:
        "Password changed successfully. Please login again.",
    });

  } catch (error) {
    next(error);
  }
};