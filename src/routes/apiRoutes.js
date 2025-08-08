import express from "express";
import APIController from "../controllers/apiController.js";

const router = express.Router();
const apiController = new APIController();

// Route to process questions using the multi-API service
router.post(
  "/process-questions",
  apiController.processQuestions.bind(apiController)
);

// Route to get API configuration
router.get("/config", apiController.getApiConfig.bind(apiController));

export default router;
