import express from "express";

import {
  checkIn,
  checkOut,
  simulateFingerprint,
  getAttendance,
  getAttendanceStats,
  getAttendanceMembers,
} from "../controllers/attendanceController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

router.use(protect);

router.use(
  authorize("owner", "receptionist", "trainer")
);

// Attendance statistics

router.get("/stats", getAttendanceStats);

// Search members for attendance

router.get("/members", getAttendanceMembers);

// Attendance history

router.get("/", getAttendance);

// Manual check-in

router.post(
  "/check-in",
  verifyOrigin,
  checkIn
);

// Manual check-out

router.post(
  "/check-out",
  verifyOrigin,
  checkOut
);

// Fingerprint simulation

router.post(
  "/simulate",
  verifyOrigin,
  authorize("owner", "receptionist"),
  simulateFingerprint
);

export default router;