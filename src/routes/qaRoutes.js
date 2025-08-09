import express from "express";
import QAController from "../controllers/qaController.js";

const router = express.Router();
const qaController = new QAController();

// Single question processing (<500 characters)
router.post("/single", qaController.processSingleQuestion.bind(qaController));

// Concise answer for individual questions (4-10 lines)
router.post("/concise", qaController.processConciseAnswer.bind(qaController));

// Batch concise answers for multiple questions
router.post(
  "/batch-concise",
  qaController.processBatchConciseAnswers.bind(qaController)
);

// Batch question processing (multiple questions)
router.post("/batch", qaController.processBatchQuestions.bind(qaController));

// Get answer by ID
router.get("/answers/:id", qaController.getAnswerById.bind(qaController));

// Get all answers (optional - for admin/monitoring)
router.get("/answers", qaController.getAllAnswers.bind(qaController));

export default router;
