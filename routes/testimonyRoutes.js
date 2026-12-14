
const express = require("express");

const {
  submitTestimony,
  getMyTestimonies,
  getAllTestimonies,
  markTestimonyReviewed
} = require("../controllers/testimonyController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const router = express.Router();

// Member routes
router.post("/", protect, submitTestimony);
router.get("/my-testimonies", protect, getMyTestimonies);

// Admin routes
router.get("/admin", protect, admin, getAllTestimonies);
router.patch("/:id/review", protect, admin, markTestimonyReviewed);

module.exports = router;
