import express from "express";

import {
  createEnquiry,
  getEnquiries,
  getEnquiryStats,
  updateEnquiry,
  convertEnquiry,
} from "../controllers/enquiryController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

router.use(protect);

router.use(
  authorize("owner", "receptionist")
);

// Statistics

router.get("/stats", getEnquiryStats);

// Enquiry history

router.get("/", getEnquiries);

// Manual enquiry

router.post(
  "/",
  verifyOrigin,
  createEnquiry
);

// Update enquiry

router.patch(
  "/:id",
  verifyOrigin,
  updateEnquiry
);

// Convert enquiry to member

router.post(
  "/:id/convert",
  verifyOrigin,
  convertEnquiry
);

export default router;