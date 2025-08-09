import { HighLimitAPIService } from "../services/index.js";
import QAModel from "../models/qaModel.js";

class QAController {
  constructor() {
    this.apiService = new HighLimitAPIService();
  }

  // Single question processing (<500 characters)
  async processSingleQuestion(req, res) {
    try {
      const { question } = req.body;

      if (!question) {
        return res.status(400).json({
          error: "Question is required",
        });
      }

      if (question.length > 500) {
        return res.status(400).json({
          error: "Question must be less than 500 characters",
        });
      }

      const startTime = Date.now();

      // Process the question using our multi-API service
      const answer = await this.apiService.processQuestions(question);

      const processingTime = Date.now() - startTime;

      // Determine which API was used (you can modify this based on your service response)
      const apiUsed = "gemini"; // Default, you can enhance this logic

      // Save to database
      const qaRecord = new QAModel({
        question,
        answer,
        apiUsed,
        processingTime,
        status: "completed",
      });

      await qaRecord.save();

      res.status(200).json({
        success: true,
        data: {
          id: qaRecord._id,
          question,
          answer,
          apiUsed,
          processingTime,
          status: "completed",
        },
        message: "Question processed successfully",
      });
    } catch (error) {
      console.error("Single question processing error:", error);

      // Save failed record
      const qaRecord = new QAModel({
        question: req.body.question,
        answer: "",
        apiUsed: "unknown",
        processingTime: 0,
        status: "failed",
        error: error.message,
      });

      await qaRecord.save();

      res.status(500).json({
        error: "Failed to process question",
        message: error.message,
      });
    }
  }

  // Concise answer for individual questions (4-10 lines)
  async processConciseAnswer(req, res) {
    try {
      const { question } = req.body;

      if (!question) {
        return res.status(400).json({
          error: "Question is required",
        });
      }

      if (question.length > 500) {
        return res.status(400).json({
          error: "Question must be less than 500 characters",
        });
      }

      const startTime = Date.now();

      // Process the question using our multi-API service with concise prompt
      const answer = await this.apiService.processConciseQuestion(question);

      const processingTime = Date.now() - startTime;

      // Determine which API was used
      const apiUsed = "gemini"; // Default, you can enhance this logic

      // Save to database
      const qaRecord = new QAModel({
        question,
        answer,
        apiUsed,
        processingTime,
        status: "completed",
        answerType: "concise", // Mark as concise answer
      });

      await qaRecord.save();

      res.status(200).json({
        success: true,
        data: {
          id: qaRecord._id,
          question,
          answer,
          apiUsed,
          processingTime,
          status: "completed",
          answerType: "concise",
        },
        message: "Concise answer generated successfully",
      });
    } catch (error) {
      console.error("Concise answer processing error:", error);

      // Save failed record
      const qaRecord = new QAModel({
        question: req.body.question,
        answer: "",
        apiUsed: "unknown",
        processingTime: 0,
        status: "failed",
        error: error.message,
        answerType: "concise",
      });

      await qaRecord.save();

      res.status(500).json({
        error: "Failed to generate concise answer",
        message: error.message,
      });
    }
  }

  // Batch concise answers for multiple questions
  async processBatchConciseAnswers(req, res) {
    try {
      const { questions } = req.body;

      if (!questions || !Array.isArray(questions)) {
        return res.status(400).json({
          error: "Questions array is required",
        });
      }

      if (questions.length === 0) {
        return res.status(400).json({
          error: "Questions array cannot be empty",
        });
      }

      if (questions.length > 50) {
        return res.status(400).json({
          error: "Maximum 50 questions allowed per batch",
        });
      }

      const batchStartTime = Date.now();
      const results = [];

      // Process all questions in parallel for efficiency
      const questionPromises = questions.map(async (questionObj, index) => {
        const { id, text } = questionObj;

        if (!text || typeof text !== "string") {
          return {
            id,
            question: text,
            answer: "AI couldn't respond to this question.",
            status: "failed",
            error: "Invalid question format",
          };
        }

        if (text.length > 500) {
          return {
            id,
            question: text,
            answer: "AI couldn't respond to this question.",
            status: "failed",
            error: "Question must be less than 500 characters",
          };
        }

        try {
          const startTime = Date.now();
          const answer = await this.apiService.processConciseQuestion(text);
          const processingTime = Date.now() - startTime;

          const apiUsed = "gemini"; // Default

          // Save to database
          const qaRecord = new QAModel({
            question: text,
            answer,
            apiUsed,
            processingTime,
            status: "completed",
            answerType: "concise",
          });

          await qaRecord.save();

          return {
            id,
            question: text,
            answer,
            apiUsed,
            processingTime,
            status: "completed",
            dbId: qaRecord._id,
          };
        } catch (error) {
          console.error(
            `Batch concise processing error for question ${index}:`,
            error
          );

          // Save failed record
          const qaRecord = new QAModel({
            question: text,
            answer: "AI couldn't respond to this question.",
            apiUsed: "unknown",
            processingTime: 0,
            status: "failed",
            error: error.message,
            answerType: "concise",
          });

          await qaRecord.save();

          return {
            id,
            question: text,
            answer: "AI couldn't respond to this question.",
            status: "failed",
            error: error.message,
            dbId: qaRecord._id,
          };
        }
      });

      // Wait for all questions to be processed
      const questionResults = await Promise.all(questionPromises);
      results.push(...questionResults);

      const totalProcessingTime = Date.now() - batchStartTime;

      const successfulCount = results.filter(
        (r) => r.status === "completed"
      ).length;
      const failedCount = results.filter((r) => r.status === "failed").length;

      res.status(200).json({
        success: true,
        data: {
          results,
          totalQuestions: questions.length,
          successfulQuestions: successfulCount,
          failedQuestions: failedCount,
          totalProcessingTime,
        },
        message: "Batch concise answers generated successfully",
      });
    } catch (error) {
      console.error("Batch concise processing error:", error);
      res.status(500).json({
        error: "Failed to process batch concise answers",
        message: error.message,
      });
    }
  }

  // Batch question processing
  async processBatchQuestions(req, res) {
    try {
      const { questions } = req.body;

      if (!questions || !Array.isArray(questions)) {
        return res.status(400).json({
          error: "Questions array is required",
        });
      }

      if (questions.length === 0) {
        return res.status(400).json({
          error: "Questions array cannot be empty",
        });
      }

      if (questions.length > 20) {
        return res.status(400).json({
          error: "Maximum 20 questions allowed per batch",
        });
      }

      const results = [];
      const batchStartTime = Date.now();

      // Process each question
      for (let i = 0; i < questions.length; i++) {
        const question = questions[i];

        if (!question || typeof question !== "string") {
          results.push({
            index: i,
            question,
            error: "Invalid question format",
            status: "failed",
          });
          continue;
        }

        if (question.length > 500) {
          results.push({
            index: i,
            question,
            error: "Question must be less than 500 characters",
            status: "failed",
          });
          continue;
        }

        try {
          const startTime = Date.now();
          const answer = await this.apiService.processQuestions(question);
          const processingTime = Date.now() - startTime;

          const apiUsed = "gemini"; // Default

          // Save to database
          const qaRecord = new QAModel({
            question,
            answer,
            apiUsed,
            processingTime,
            status: "completed",
          });

          await qaRecord.save();

          results.push({
            index: i,
            id: qaRecord._id,
            question,
            answer,
            apiUsed,
            processingTime,
            status: "completed",
          });
        } catch (error) {
          console.error(`Batch processing error for question ${i}:`, error);

          // Save failed record
          const qaRecord = new QAModel({
            question,
            answer: "",
            apiUsed: "unknown",
            processingTime: 0,
            status: "failed",
            error: error.message,
          });

          await qaRecord.save();

          results.push({
            index: i,
            question,
            error: error.message,
            status: "failed",
          });
        }
      }

      const totalProcessingTime = Date.now() - batchStartTime;

      res.status(200).json({
        success: true,
        data: {
          results,
          totalQuestions: questions.length,
          successfulQuestions: results.filter((r) => r.status === "completed")
            .length,
          failedQuestions: results.filter((r) => r.status === "failed").length,
          totalProcessingTime,
        },
        message: "Batch processing completed",
      });
    } catch (error) {
      console.error("Batch processing error:", error);
      res.status(500).json({
        error: "Failed to process batch questions",
        message: error.message,
      });
    }
  }

  // Get answer by ID
  async getAnswerById(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          error: "Answer ID is required",
        });
      }

      const qaRecord = await QAModel.findById(id);

      if (!qaRecord) {
        return res.status(404).json({
          error: "Answer not found",
        });
      }

      res.status(200).json({
        success: true,
        data: {
          id: qaRecord._id,
          question: qaRecord.question,
          answer: qaRecord.answer,
          apiUsed: qaRecord.apiUsed,
          processingTime: qaRecord.processingTime,
          status: qaRecord.status,
          error: qaRecord.error,
          createdAt: qaRecord.createdAt,
          updatedAt: qaRecord.updatedAt,
        },
      });
    } catch (error) {
      console.error("Get answer error:", error);
      res.status(500).json({
        error: "Failed to get answer",
        message: error.message,
      });
    }
  }

  // Get all answers (optional endpoint for admin/monitoring)
  async getAllAnswers(req, res) {
    try {
      const { page = 1, limit = 10, status } = req.query;

      const query = {};
      if (status) {
        query.status = status;
      }

      const skip = (page - 1) * limit;

      const qaRecords = await QAModel.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const total = await QAModel.countDocuments(query);

      res.status(200).json({
        success: true,
        data: {
          answers: qaRecords,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit),
          },
        },
      });
    } catch (error) {
      console.error("Get all answers error:", error);
      res.status(500).json({
        error: "Failed to get answers",
        message: error.message,
      });
    }
  }
}

export default QAController;
