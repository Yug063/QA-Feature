import { HighLimitAPIService } from "../services/index.js";

class APIController {
  constructor() {
    this.apiService = new HighLimitAPIService();
  }

  async processQuestions(req, res) {
    try {
      const { text } = req.body;

      if (!text) {
        return res.status(400).json({
          error: "Text is required",
        });
      }

      const result = await this.apiService.processQuestions(text);

      res.json({
        success: true,
        result,
        message: "Text processed successfully",
      });
    } catch (error) {
      console.error("API processing error:", error);
      res.status(500).json({
        error: "Failed to process text",
        message: error.message,
      });
    }
  }

  async getApiConfig(req, res) {
    try {
      const config = this.apiService.getApiConfig();
      res.json({
        success: true,
        config,
      });
    } catch (error) {
      res.status(500).json({
        error: "Failed to get API configuration",
        message: error.message,
      });
    }
  }
}

export default APIController;
