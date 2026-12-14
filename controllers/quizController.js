
const Quiz = require("../models/Quiz");

// CREATE A QUIZ QUESTION
const createQuiz = async (req, res) => {
  try {
    const { question, deadline } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a quiz question."
      });
    }

    let parsedDeadline = null;

    if (deadline) {
      parsedDeadline = new Date(deadline);

      if (Number.isNaN(parsedDeadline.getTime())) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid deadline."
        });
      }

      if (parsedDeadline <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "The deadline must be in the future."
        });
      }
    }

    const quiz = await Quiz.create({
      question: question.trim(),
      deadline: parsedDeadline,
      createdBy: req.user._id
    });

    return res.status(201).json({
      success: true,
      message: "Quiz question created successfully.",
      quiz
    });

  } catch (error) {
    console.error("Create quiz error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create quiz question."
    });
  }
};


// GET ALL QUIZ QUESTIONS (ADMIN)
const getAllQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes
    });

  } catch (error) {
    console.error("Get quizzes error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve quiz questions."
    });
  }
};


// GET PUBLISHED QUIZZES (MEMBERS)

const getPublishedQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({
      status: { $in: ["published", "closed"] }
    })
      .select("question status deadline publishedAt createdAt")
      .sort({ publishedAt: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes
    });

  } catch (error) {
    console.error("Get member quizzes error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve quiz questions."
    });
  }
};



// UPDATE A QUIZ QUESTION (ADMIN)
const updateQuiz = async (req, res) => {
  try {
    const { question, deadline } = req.body;

    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz question not found."
      });
    }

    if (quiz.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "Closed quiz questions cannot be edited."
      });
    }

    if (question !== undefined) {
      if (typeof question !== "string" || !question.trim()) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid question."
        });
      }

      quiz.question = question.trim();
    }

    if (deadline !== undefined) {
      if (deadline === null || deadline === "") {
        quiz.deadline = null;
      } else {
        const parsedDeadline = new Date(deadline);

        if (Number.isNaN(parsedDeadline.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Please provide a valid deadline."
          });
        }

        if (parsedDeadline <= new Date()) {
          return res.status(400).json({
            success: false,
            message: "The deadline must be in the future."
          });
        }

        quiz.deadline = parsedDeadline;
      }
    }

    await quiz.save();

    return res.status(200).json({
      success: true,
      message: "Quiz question updated successfully.",
      quiz
    });

  } catch (error) {
    console.error("Update quiz error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update quiz question."
    });
  }
};


// PUBLISH A QUIZ QUESTION (ADMIN)
const publishQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz question not found."
      });
    }

    if (quiz.status === "closed") {
      return res.status(400).json({
        success: false,
        message: "A closed quiz cannot be published again."
      });
    }

    if (quiz.deadline && quiz.deadline <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "The quiz deadline has already passed."
      });
    }

    quiz.status = "published";
    quiz.publishedAt = new Date();

    await quiz.save();

    return res.status(200).json({
      success: true,
      message: "Quiz question published successfully.",
      quiz
    });

  } catch (error) {
    console.error("Publish quiz error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to publish quiz question."
    });
  }
};


// CLOSE A QUIZ QUESTION (ADMIN)
const closeQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz question not found."
      });
    }

    quiz.status = "closed";

    await quiz.save();

    return res.status(200).json({
      success: true,
      message: "Quiz question closed successfully.",
      quiz
    });

  } catch (error) {
    console.error("Close quiz error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to close quiz question."
    });
  }
};


module.exports = {
  createQuiz,
  getAllQuizzes,
  getPublishedQuizzes,
  updateQuiz,
  publishQuiz,
  closeQuiz
};
