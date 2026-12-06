import express from "express";
import rateLimit from "express-rate-limit";

import {
  getPublicReceipt,
} from "../controllers/receiptController.js";

const router = express.Router();

const receiptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Try again later.",
  },
});

router.get(
  "/:token",
  receiptLimiter,
  getPublicReceipt
);

export default router;