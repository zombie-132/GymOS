import express from "express";
import rateLimit from "express-rate-limit";

import {
  createStaff,
  getStaff,
  getStaffStats,
  updateStaff,
  updateStaffStatus,
  resetStaffPassword,
} from "../controllers/staffController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many password reset requests",
  },
});

router.use(protect);

router.use(authorize("owner"));

// Staff statistics

router.get("/stats", getStaffStats);

// Staff directory

router.get("/", getStaff);

// Create staff account

router.post(
  "/",
  verifyOrigin,
  createStaff
);

// Update staff details

router.patch(
  "/:id",
  verifyOrigin,
  updateStaff
);

// Activate or deactivate staff

router.patch(
  "/:id/status",
  verifyOrigin,
  updateStaffStatus
);

// Reset password

router.patch(
  "/:id/password",
  verifyOrigin,
  passwordResetLimiter,
  resetStaffPassword
);

export default router;