import express from "express";

import {
  recordPayment,
  getPayments,
  getPaymentById,
} from "../controllers/paymentController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

router.use(protect);

router.use(
  authorize("owner", "receptionist")
);

// Payment history

router.get("/", getPayments);

// Single payment details

router.get("/:id", getPaymentById);

// Record payment

router.post(
  "/",
  verifyOrigin,
  recordPayment
);

export default router;