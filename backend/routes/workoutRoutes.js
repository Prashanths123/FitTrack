const express = require("express");
const mongoose = require("mongoose");
const Workout = require("../models/Workout");
const requireAuth = require("../middleware/requireAuth");
const { validateWorkout, isBlank } = require("../utils/validate");

const router = express.Router();
router.use(requireAuth); // every workout route needs a valid JWT

const FIELDS = ["exercise", "sets", "reps", "duration", "date"];

// Copy only allowed fields (prevents a client from setting `user`).
function pickWorkout(body) {
  const out = {};
  for (const k of FIELDS) {
    if (body[k] === undefined) continue;
    if (k === "exercise") out[k] = String(body[k]).trim();
    else if (k === "date") out[k] = isBlank(body[k]) ? new Date() : new Date(body[k]);
    else out[k] = Number(body[k]);
  }
  return out;
}

// Loads the workout only if it belongs to the logged-in user.
// Returns 404 (not 403) for other users' workouts so ids can't be probed.
async function findOwned(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ message: "Invalid workout id" });
    return null;
  }
  const workout = await Workout.findOne({ _id: req.params.id, user: req.user._id });
  if (!workout) res.status(404).json({ message: "Workout not found" });
  return workout;
}

// POST /api/workouts
router.post("/", async (req, res, next) => {
  try {
    const errors = validateWorkout(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    const workout = await Workout.create({ ...pickWorkout(req.body), user: req.user._id });
    res.status(201).json(workout);
  } catch (e) { next(e); }
});

// GET /api/workouts  (newest first)
router.get("/", async (req, res, next) => {
  try {
    const workouts = await Workout.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 });
    res.json(workouts);
  } catch (e) { next(e); }
});

// GET /api/workouts/:id
router.get("/:id", async (req, res, next) => {
  try {
    const workout = await findOwned(req, res);
    if (workout) res.json(workout);
  } catch (e) { next(e); }
});

// PUT /api/workouts/:id  (partial update allowed)
router.put("/:id", async (req, res, next) => {
  try {
    const errors = validateWorkout(req.body, { partial: true });
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    const workout = await findOwned(req, res);
    if (!workout) return;
    Object.assign(workout, pickWorkout(req.body));
    await workout.save();
    res.json(workout);
  } catch (e) { next(e); }
});

// DELETE /api/workouts/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const workout = await findOwned(req, res);
    if (!workout) return;
    await workout.deleteOne();
    res.json({ message: "Workout deleted", id: workout._id });
  } catch (e) { next(e); }
});

module.exports = router;
