
import express from "express";
import {
  testGemini,
  chatWithAI,
} from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/test", testGemini);

router.post("/chat", protect, chatWithAI);

export default router;
