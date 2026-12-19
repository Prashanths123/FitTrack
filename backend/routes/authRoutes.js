const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const requireAuth = require("../middleware/requireAuth");
const { validateSignup, validateLogin, isBlank } = require("../utils/validate");

const router = express.Router();

const signToken = (user) =>
  jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  height: u.height,
  weight: u.weight,
  goal: u.goal,
  createdAt: u.createdAt,
});

const toNumberOrUndefined = (v) => (isBlank(v) ? undefined : Number(v));

// POST /api/auth/signup
router.post("/signup", async (req, res, next) => {
  try {
    const errors = validateSignup(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    const email = req.body.email.trim().toLowerCase();
    if (await User.exists({ email })) {
      return res.status(409).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const user = await User.create({
      name: req.body.name.trim(),
      email,
      password: hashedPassword,
      height: toNumberOrUndefined(req.body.height),
      weight: toNumberOrUndefined(req.body.weight),
      goal: isBlank(req.body.goal) ? undefined : req.body.goal.trim(),
    });

    res.status(201).json({ message: "Signup Successful", token: signToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "User already exists" });
    next(error);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const errors = validateLogin(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    const email = String(req.body.email).trim().toLowerCase();
    const user = await User.findOne({ email }).select("+password");
    // Same message for unknown email and wrong password (no user enumeration).
    if (!user || !(await bcrypt.compare(String(req.body.password), user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ message: "Login Successful", token: signToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

// PUT /api/auth/me  — update profile (email/password are not editable here)
router.put("/me", requireAuth, async (req, res, next) => {
  try {
    const { name, height, weight, goal } = req.body || {};
    const errors = validateSignup({
      name: name === undefined ? req.user.name : name,
      email: req.user.email,
      password: "unchanged",
      height,
      weight,
      goal,
    });
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    if (name !== undefined) req.user.name = String(name).trim();
    if (height !== undefined) req.user.height = toNumberOrUndefined(height);
    if (weight !== undefined) req.user.weight = toNumberOrUndefined(weight);
    if (goal !== undefined) req.user.goal = isBlank(goal) ? undefined : String(goal).trim();
    await req.user.save();

    res.json({ message: "Profile updated", user: publicUser(req.user) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
