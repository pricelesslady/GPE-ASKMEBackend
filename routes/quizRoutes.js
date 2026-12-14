
const express = require("express");

const {
  createQuiz,
  getAllQuizzes,
  getPublishedQuizzes,
  updateQuiz,
  publishQuiz,
  closeQuiz
} = require("../controllers/quizController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const router = express.Router();

// Members: view published questions
router.get("/published", protect, getPublishedQuizzes);

// Admin: create and manage questions
router.post("/", protect, admin, createQuiz);
router.get("/admin", protect, admin, getAllQuizzes);
router.put("/:id", protect, admin, updateQuiz);
router.patch("/:id/publish", protect, admin, publishQuiz);
router.patch("/:id/close", protect, admin, closeQuiz);

module.exports = router;
