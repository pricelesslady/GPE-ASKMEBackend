
const mongoose = require("mongoose");

const testimonySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    content: {
      type: String,
      required: [true, "Testimony content is required"],
      trim: true,
      maxlength: 10000
    },

    permissionToShare: {
      type: Boolean,
      required: true,
      default: false
    },

    status: {
      type: String,
      enum: ["submitted", "reviewed"],
      default: "submitted"
    }
  },
  {
    timestamps: true
  }
);

const Testimony = mongoose.model("Testimony", testimonySchema);

module.exports = Testimony;
