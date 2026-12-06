import express from "express";
import rateLimit from "express-rate-limit";

import {
  login,
  logout,
  getMe,
  changePassword,
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

// Login rate limiter

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Try again later.",
  },
});

// Password change rate limiter

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password change attempts. Try again later.",
  },
});

// Authentication routes

router.post(
  "/login",
  verifyOrigin,
  loginLimiter,
  login
);

router.post(
  "/logout",
  verifyOrigin,
  logout
);

router.get(
  "/me",
  protect,
  getMe
);

// Change password

router.patch(
  "/change-password",
  verifyOrigin,
  protect,
  passwordLimiter,
  changePassword
);

export default router;