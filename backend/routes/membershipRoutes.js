import express from "express";

import {
  createMembership,
  getMemberships,
  getMembershipById,
} from "../controllers/membershipController.js";

import protect from "../middleware/authMiddleware.js";

import authorize from "../middleware/roleMiddleware.js";

import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

// Authentication and role verification

router.use(protect);

router.use(
  authorize("owner", "receptionist")
);

// Get all memberships

router.get("/", getMemberships);

// Get membership details

router.get("/:id", getMembershipById);

// Assign membership

router.post(
  "/",
  verifyOrigin,
  createMembership
);

export default router;