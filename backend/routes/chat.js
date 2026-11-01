import express from "express";
import { chatWithAI } from "../controllers/chatcontrollers.js";

const router = express.Router();

router.post("/", (req, res, next) => {
  console.log("✅ /api/chat route was hit");
  next();
}, chatWithAI);

export default router;