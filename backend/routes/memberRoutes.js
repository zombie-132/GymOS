import express from "express";

import {
  enableMemberAccount,
} from "../controllers/memberPortalController.js";

import {
  createMember,
  getMembers,
  getMemberById,
  updateMember,
  updateMemberStatus,
  updateBiometricId,
  deleteMember,
} from "../controllers/memberController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

router.use(protect);

router.use(authorize("owner", "receptionist"));

// Register member
router.post("/", verifyOrigin, createMember);

// Get all members
router.get("/", getMembers);

// Get single member
router.get("/:id", getMemberById);

// Update member details
router.patch("/:id", verifyOrigin, updateMember);

// Activate or deactivate member
router.patch(
  "/:id/status",
  verifyOrigin,
  authorize("owner"),
  updateMemberStatus
);

// Assign biometric ID
router.patch(
  "/:id/biometric",
  verifyOrigin,
  authorize("owner"),
  updateBiometricId
);

// Enable member portal account
router.post(
  "/:id/enable-account",
  verifyOrigin,
  authorize("owner"),
  enableMemberAccount
);

// Delete member
router.delete(
  "/:id",
  verifyOrigin,
  authorize("owner"),
  deleteMember
);

export default router;