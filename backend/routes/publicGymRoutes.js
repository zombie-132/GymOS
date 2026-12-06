import express from "express";
import { getPublicGym } from "../controllers/publicGymController.js";

const router = express.Router();

router.get("/", getPublicGym);

export default router;