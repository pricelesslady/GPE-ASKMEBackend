
const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Quiz question is required"],
      trim: true,
      maxlength: 2000
    },

    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft"
    },

    deadline: {
      type: Date,
      default: null
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    publishedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

const Quiz = mongoose.model("Quiz", quizSchema);

module.exports = Quiz;
