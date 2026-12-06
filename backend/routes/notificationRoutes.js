import express from "express";

import {
  getNotifications,
  simulateNotification,
} from "../controllers/notificationController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

router.use(protect);

router.use(
  authorize("owner", "receptionist")
);

router.get("/", getNotifications);

router.post(
  "/:id/simulate",
  verifyOrigin,
  simulateNotification
);

export default router;