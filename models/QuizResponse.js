
const mongoose = require("mongoose");

const quizResponseSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: true
    },

    answer: {
      type: String,
      required: true,
      trim: true,
      maxlength: 10000
    },

    wordCount: {
      type: Number,
      required: true,
      min: 1,
      max: 500
    },

    isWinner: {
      type: Boolean,
      default: false
    },

    reviewed: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

// One response per member per quiz
quizResponseSchema.index(
  { user: 1, quiz: 1 },
  { unique: true }
);

const QuizResponse = mongoose.model(
  "QuizResponse",
  quizResponseSchema
);

module.exports = QuizResponse;
