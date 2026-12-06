import express from "express";

import {
  getMemberDashboard,
  getMemberAttendance,
  getMemberMemberships,
  getMemberReceipts,
} from "../controllers/memberPortalController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);

router.use(authorize("member"));

router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.get("/dashboard", getMemberDashboard);

router.get("/attendance", getMemberAttendance);

router.get("/memberships", getMemberMemberships);

router.get("/receipts", getMemberReceipts);

export default router;