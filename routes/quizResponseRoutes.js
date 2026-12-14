
const express = require("express");

const {
  submitQuizResponse,
  getMyQuizResponses,
  getAllQuizResponses,
  selectQuizWinner,
  markResponseReviewed
} = require("../controllers/quizResponseController");

const  protect  = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const router = express.Router();

router.post("/", protect, submitQuizResponse);

router.get("/my-responses", protect, getMyQuizResponses);

router.get("/admin", protect, admin, getAllQuizResponses);

router.patch("/:id/winner", protect, admin, selectQuizWinner);

router.patch("/:id/review", protect, admin, markResponseReviewed);

module.exports = router;
