import express from "express";

import {
  getReceipts,
  getReceiptById,
  revokeReceipt,
} from "../controllers/receiptController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

router.use(protect);

router.use(
  authorize("owner", "receptionist")
);

// Receipt directory

router.get("/", getReceipts);

// Receipt details

router.get("/:id", getReceiptById);

// Owner-only receipt revocation

router.patch(
  "/:id/revoke",
  verifyOrigin,
  authorize("owner"),
  revokeReceipt
);

export default router;