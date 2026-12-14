
const mongoose = require("mongoose");

const suggestionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    content: {
      type: String,
      required: [true, "Suggestion content is required"],
      trim: true,
      maxlength: 3000
    },

    status: {
      type: String,
      enum: ["new", "reviewed", "considered", "implemented"],
      default: "new"
    }
  },
  {
    timestamps: true
  }
);

const Suggestion = mongoose.model("Suggestion", suggestionSchema);

module.exports = Suggestion;
