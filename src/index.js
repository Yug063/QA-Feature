import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import apiRoutes from "./routes/apiRoutes.js";
import qaRoutes from "./routes/qaRoutes.js";
// import authRoutes from './routes/auth.routes.js';
// import userRoutes from './routes/user.routes.js';
// import postRoutes from './routes/post.routes.js';

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use("/api", apiRoutes);
app.use("/api/qa", qaRoutes);
// app.use('/api/auth', authRoutes);
// app.use('/api/users', userRoutes);
// app.use('/api/posts', postRoutes);

// Health check route
app.get("/health", (req, res) => {
  res.status(200).json({ status: "Welcome to vistagram" });
});

// Connect to MongoDB
const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/vistagram";

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err.message);
  });
