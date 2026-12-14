
const express = require("express");

const {
  registerUser,
  loginUser
} = require("../controllers/authController");

const  protect = require("../middleware/authMiddleware");
const authLimiter = require("../middleware/rateLimitMiddleware");

const router = express.Router();

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);

router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    message: "You are authenticated.",
    user: {
      id: req.user._id,
      fullName: req.user.fullName,
      email: req.user.email,
      role: req.user.role
    }
  });
});

module.exports = router;
