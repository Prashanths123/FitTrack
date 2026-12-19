const mongoose = require("mongoose");

const workoutSchema = new mongoose.Schema(
  {
    // Owner of the workout: every query is scoped by this field.
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    exercise: { type: String, required: true, trim: true, maxlength: 60 },
    sets: { type: Number, required: true, min: 1, max: 100 },
    reps: { type: Number, required: true, min: 1, max: 1000 },
    duration: { type: Number, required: true, min: 1, max: 600 }, // minutes
    // Day the workout was done (defaults to now); used for weekly stats/streak.
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

workoutSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model("Workout", workoutSchema);
