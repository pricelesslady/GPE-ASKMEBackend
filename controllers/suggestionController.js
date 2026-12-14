
const Suggestion = require("../models/Suggestion");

// SUBMIT A SUGGESTION
const submitSuggestion = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide your suggestion."
      });
    }

    if (content.trim().length > 3000) {
      return res.status(400).json({
        success: false,
        message: "Your suggestion cannot exceed 3000 characters."
      });
    }

    const suggestion = await Suggestion.create({
      user: req.user._id,
      content: content.trim()
    });

    return res.status(201).json({
      success: true,
      message: "Your suggestion has been submitted successfully.",
      suggestion: {
        id: suggestion._id,
        content: suggestion.content,
        status: suggestion.status,
        createdAt: suggestion.createdAt
      }
    });

  } catch (error) {
    console.error("Suggestion submission error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your suggestion."
    });
  }
};


// ADMIN: GET ALL SUGGESTIONS
const getAllSuggestions = async (req, res) => {
  try {
    const suggestions = await Suggestion.find()
      .populate("user", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: suggestions.length,
      suggestions
    });

  } catch (error) {
    console.error("Get suggestions error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve suggestions."
    });
  }
};


 // MEMBER: GET OWN SUGGESTIONS
const getMySuggestions = async (req, res) => {
  try {
    const suggestions = await Suggestion.find({
      user: req.user._id
    })
      .select("content status createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: suggestions.length,
      suggestions
    });

  } catch (error) {
    console.error("Get my suggestions error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your suggestions."
    });
  }
};


// ADMIN: UPDATE SUGGESTION STATUS
const updateSuggestionStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "new",
      "reviewed",
      "considered",
      "implemented"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid suggestion status."
      });
    }

    const suggestion = await Suggestion.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { returnDocument: "after", runValidators: true }
    ).populate("user", "fullName email");

    if (!suggestion) {
      return res.status(404).json({
        success: false,
        message: "Suggestion not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Suggestion status updated successfully.",
      suggestion
    });

  } catch (error) {
    console.error("Update suggestion error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update suggestion status."
    });
  }
};



module.exports = {
  submitSuggestion,
  getMySuggestions,
  getAllSuggestions,
  updateSuggestionStatus
};

