
import express from "express";

import {
    getDashboardOverview,
    getCandidatePipeline,
    getRecentCandidates
} from "../controllers/dashboardController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorize("admin", "recruiter"));

router.get("/overview", getDashboardOverview);

router.get("/pipeline", getCandidatePipeline);

router.get("/recent-candidates", getRecentCandidates);

export default router;
