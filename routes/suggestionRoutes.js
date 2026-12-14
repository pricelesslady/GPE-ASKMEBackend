
const express = require("express");

const {
  submitSuggestion,
  getMySuggestions,
  getAllSuggestions,
  updateSuggestionStatus
} = require("../controllers/suggestionController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const router = express.Router();

// Members: submit suggestions
router.post("/", protect, submitSuggestion);

// Members: retrieve their own suggestions
router.get("/my-suggestions", protect, getMySuggestions);

// Admin: retrieve all suggestions
router.get("/admin", protect, admin, getAllSuggestions);

// Admin: update suggestion status
router.patch("/:id/status", protect, admin, updateSuggestionStatus);

module.exports = router;
