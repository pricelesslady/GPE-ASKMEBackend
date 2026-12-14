
const mongoose = require("mongoose");

const Quiz = require("../models/Quiz");
const QuizResponse = require("../models/QuizResponse");

// Count words accurately
const countWords = (text) => {
  const words = text.trim().match(/\S+/gu);
  return words ? words.length : 0;
};

// Submit quiz response
const submitQuizResponse = async (req, res) => {
  try {
    const { quizId, answer } = req.body;

    if (
      typeof quizId !== "string" ||
      !mongoose.isValidObjectId(quizId)
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid quiz ID is required."
      });
    }

    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(400).json({
        success: false,
        message: "Your answer cannot be empty."
      });
    }

    const cleanAnswer = answer.trim();

    if (cleanAnswer.length > 10000) {
      return res.status(400).json({
        success: false,
        message: "Your answer is too long."
      });
    }

    const wordCount = countWords(cleanAnswer);

    if (wordCount > 500) {
      return res.status(400).json({
        success: false,
        message: "Your answer cannot exceed 500 words."
      });
    }

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz question not found."
      });
    }

    if (quiz.status !== "published") {
      return res.status(400).json({
        success: false,
        message: "This quiz is not accepting responses."
      });
    }

    if (quiz.deadline && new Date() > quiz.deadline) {
      return res.status(400).json({
        success: false,
        message: "The submission deadline has passed."
      });
    }

    const existingResponse = await QuizResponse.findOne({
      user: req.user._id,
      quiz: quizId
    });

    if (existingResponse) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted an answer for this question."
      });
    }

    const response = await QuizResponse.create({
      user: req.user._id,
      quiz: quizId,
      answer: cleanAnswer,
      wordCount
    });

    return res.status(201).json({
      success: true,
      message: "Your quiz answer has been submitted successfully.",
      response: {
        id: response._id,
        quiz: response.quiz,
        wordCount: response.wordCount,
        submittedAt: response.createdAt
      }
    });

  } catch (error) {
    // Handles simultaneous duplicate submissions too
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted an answer for this question."
      });
    }

    console.error("Quiz submission error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your answer at this time."
    });
  }
};

// Get logged-in member's responses
const getMyQuizResponses = async (req, res) => {
  try {
    const responses = await QuizResponse.find({
      user: req.user._id
    })
      .populate("quiz", "question status deadline")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: responses.length,
      responses
    });

  } catch (error) {
    console.error("Member responses error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your quiz responses."
    });
  }
};

// Admin: Get all quiz responses
const getAllQuizResponses = async (req, res) => {
  try {
    const filter = {};

    if (req.query.quizId) {
      if (!mongoose.isValidObjectId(req.query.quizId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid quiz ID."
        });
      }

      filter.quiz = req.query.quizId;
    }

    const responses = await QuizResponse.find(filter)
      .populate("user", "fullName email")
      .populate("quiz", "question status deadline")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: responses.length,
      responses
    });

  } catch (error) {
    console.error("Admin responses error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve quiz responses."
    });
  }
};

// Admin: Select a winner manually
const selectQuizWinner = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid response ID."
      });
    }

    const selectedResponse = await QuizResponse.findById(id);

    if (!selectedResponse) {
      return res.status(404).json({
        success: false,
        message: "Quiz response not found."
      });
    }

    // Clear the previous winner for this quiz
    await QuizResponse.updateMany(
      { quiz: selectedResponse.quiz },
      { $set: { isWinner: false } }
    );

    // Select the new winner
    const winner = await QuizResponse.findByIdAndUpdate(
      id,
      {
        $set: {
          isWinner: true,
          reviewed: true
        }
      },
      { returnDocument: "after" }
    )
      .populate("user", "fullName email")
      .populate("quiz", "question");

    return res.status(200).json({
      success: true,
      message: "Quiz winner selected successfully.",
      winner
    });

  } catch (error) {
    console.error("Winner selection error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to select the quiz winner."
    });
  }
};

// Admin: Mark response as reviewed
const markResponseReviewed = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid response ID."
      });
    }

    const response = await QuizResponse.findByIdAndUpdate(
      id,
      { $set: { reviewed: true } },
      { returnDocument: "after" }
    );

    if (!response) {
      return res.status(404).json({
        success: false,
        message: "Quiz response not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Response marked as reviewed.",
      response
    });

  } catch (error) {
    console.error("Review response error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update the response."
    });
  }
};

module.exports = {
  submitQuizResponse,
  getMyQuizResponses,
  getAllQuizResponses,
  selectQuizWinner,
  markResponseReviewed
};
