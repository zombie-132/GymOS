import express from "express";

import {
  getSettings,
  updateSettings,
} from "../controllers/settingsController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

router.use(protect);
router.use(authorize("owner"));

router.get("/", getSettings);

router.patch(
  "/",
  verifyOrigin,
  updateSettings
);

export default router;