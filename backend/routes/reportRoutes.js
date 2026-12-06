import express from "express";

import {
  getReports,
} from "../controllers/reportController.js";

import protect from "../middleware/authMiddleware.js";
import authorize from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(protect);

router.use(authorize("owner"));

router.get("/", getReports);

export default router;