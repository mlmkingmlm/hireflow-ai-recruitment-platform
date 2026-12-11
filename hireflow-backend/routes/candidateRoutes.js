
import express from "express";

import {
    createCandidate,
    getAllCandidates,
    getSingleCandidate,
    updateCandidate,
    updateCandidateStage,
    deleteCandidate
} from "../controllers/candidateController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(authorize("admin", "recruiter"));

router.post("/", createCandidate);

router.get("/", getAllCandidates);

router.get("/:id", getSingleCandidate);

router.put("/:id", updateCandidate);

router.patch("/:id/stage", updateCandidateStage);

router.delete("/:id", deleteCandidate);

export default router;
