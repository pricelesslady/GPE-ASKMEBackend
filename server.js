
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const testimonyRoutes = require("./routes/testimonyRoutes");
const quizRoutes = require("./routes/quizRoutes");
const quizResponseRoutes = require("./routes/quizResponseRoutes");
const suggestionRoutes = require("./routes/suggestionRoutes");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  process.env.CLIENT_URL
].filter(Boolean);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow tools like Postman that don't send an origin
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Access denied by CORS policy."));
    }
  })
);

// Middleware
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/testimonies", testimonyRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/quiz-responses", quizResponseRoutes);
app.use("/api/suggestions", suggestionRoutes);

// API health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "GB-askme API is running successfully."
  });
});

// Unknown route handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Central error handler
app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  res.status(error.status || 500).json({
    success: false,
    message:
      error.status && error.status < 500
        ? error.message
        : "An unexpected server error occurred."
  });
});

// Start server only after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`GB-askme server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
