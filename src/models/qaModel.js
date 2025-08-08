import mongoose from "mongoose";

const qaSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    answer: {
      type: String,
      required: true,
    },
    apiUsed: {
      type: String,
      enum: ["gemini", "huggingface", "groq"],
      required: true,
    },
    processingTime: {
      type: Number, // in milliseconds
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    error: {
      type: String,
      default: null,
    },
    answerType: {
      type: String,
      enum: ["detailed", "concise"],
      default: "detailed",
    },
  },
  {
    timestamps: true,
  }
);

const QAModel = mongoose.model("QA", qaSchema);

export default QAModel;
