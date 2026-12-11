
import express from "express";

import {
    createJob,
    getAllJobs,
    getSingleJob,
    updateJob,
    deleteJob
} from "../controllers/jobController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// All job routes require authentication
router.use(protect);

// Create job
router.post("/", authorize("admin", "recruiter"), createJob);

// Get all jobs
router.get("/", authorize("admin", "recruiter"), getAllJobs);

// Get single job
router.get("/:id", authorize("admin", "recruiter"), getSingleJob);

// Update job
router.put("/:id", authorize("admin", "recruiter"), updateJob);

// Delete job
router.delete("/:id", authorize("admin", "recruiter"), deleteJob);

export default router;
