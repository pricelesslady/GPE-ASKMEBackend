
const Testimony = require("../models/Testimony");

// @desc    Submit a testimony
// @route   POST /api/testimonies
// @access  Private
const submitTestimony = async (req, res) => {
  try {
    const { content, permissionToShare } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please write your testimony."
      });
    }

    if (typeof permissionToShare !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please specify whether you permit public sharing."
      });
    }

    if (content.trim().length > 10000) {
      return res.status(400).json({
        success: false,
        message: "Your testimony is too long."
      });
    }

    const testimony = await Testimony.create({
      user: req.user._id,
      content: content.trim(),
      permissionToShare
    });

    return res.status(201).json({
      success: true,
      message: "Your testimony has been submitted successfully.",
      testimony: {
        id: testimony._id,
        content: testimony.content,
        permissionToShare: testimony.permissionToShare,
        status: testimony.status,
        createdAt: testimony.createdAt
      }
    });

  } catch (error) {
    console.error("Testimony submission error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your testimony."
    });
  }
};


// @desc    Get testimonies submitted by the logged-in member
// @route   GET /api/testimonies/my-testimonies
// @access  Private
const getMyTestimonies = async (req, res) => {
  try {
    const testimonies = await Testimony.find({
      user: req.user._id
    })
      .select("content permissionToShare status createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: testimonies.length,
      testimonies
    });

  } catch (error) {
    console.error("Fetch my testimonies error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your testimonies."
    });
  }
};


// @desc    Get all testimonies
// @route   GET /api/testimonies/admin
// @access  Admin
const getAllTestimonies = async (req, res) => {
  try {
    const testimonies = await Testimony.find()
      .populate("user", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: testimonies.length,
      testimonies
    });

  } catch (error) {
    console.error("Fetch testimonies error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve testimonies."
    });
  }
};


// @desc    Mark a testimony as reviewed
// @route   PATCH /api/testimonies/:id/review
// @access  Admin
const markTestimonyReviewed = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[a-f\d]{24}$/i.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid testimony ID."
      });
    }

    const testimony = await Testimony.findByIdAndUpdate(
      id,
      { status: "reviewed" },
      { returnDocument: "after", runValidators: true }
    ).populate("user", "fullName email");

    if (!testimony) {
      return res.status(404).json({
        success: false,
        message: "Testimony not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Testimony marked as reviewed.",
      testimony
    });

  } catch (error) {
    console.error("Mark testimony reviewed error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update testimony status."
    });
  }
};


module.exports = {
  submitTestimony,
  getMyTestimonies,
  getAllTestimonies,
  markTestimonyReviewed
};
