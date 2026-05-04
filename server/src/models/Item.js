const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: ["anime", "manga", "manhwa", "movie"],
    },
    status: {
      type: String,
      enum: ["Watching", "Reading", "Completed", "Dropped", "Plan"],
      default: "Plan",
    },
    rating: { type: Number, min: 0, max: 10, default: 0 },
    genres: [{ type: String }],
    tags: [{ type: String }],
    coverImage: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", itemSchema);
