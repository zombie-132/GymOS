import express from "express";

import {
  createPlan,
  getPlans,
  getPlanById,
  updatePlan,
  updatePlanStatus,
} from "../controllers/planController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";
import verifyOrigin from "../middleware/verifyOrigin.js";

const router = express.Router();

router.use(protect);

router.use(authorize("owner", "receptionist"));

// View plans

router.get("/", getPlans);

router.get("/:id", getPlanById);

// Owner-only operations

router.post(
  "/",
  verifyOrigin,
  authorize("owner"),
  createPlan
);

router.patch(
  "/:id",
  verifyOrigin,
  authorize("owner"),
  updatePlan
);

router.patch(
  "/:id/status",
  verifyOrigin,
  authorize("owner"),
  updatePlanStatus
);

export default router;