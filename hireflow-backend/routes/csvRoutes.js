
import express from "express";

import { protect, authorize } from "../middleware/authMiddleware.js";
import uploadCSV from "../middleware/uploadMiddleware.js";

import {
    importCandidatesCSV
} from "../controllers/csvImportController.js";

const router = express.Router();

router.use(protect);
router.use(authorize("admin", "recruiter"));

router.post(
    "/candidates",
    uploadCSV.single("file"),
    importCandidatesCSV
);

export default router;
