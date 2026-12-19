const express = require("express");
const Workout = require("../models/Workout");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

const DAY = 24 * 60 * 60 * 1000;
const startOfUtcDay = (d) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

// Streak = consecutive days with ≥1 workout, ending today (or yesterday,
// so the streak isn't "lost" before you've trained today).
function computeStreak(dayStrings, now = new Date()) {
  const days = new Set(dayStrings);
  const key = (d) => d.toISOString().slice(0, 10);
  let cursor = startOfUtcDay(now);
  if (!days.has(key(cursor))) cursor = new Date(cursor.getTime() - DAY);
  let streak = 0;
  while (days.has(key(cursor))) {
    streak++;
    cursor = new Date(cursor.getTime() - DAY);
  }
  return streak;
}

// GET /api/dashboard/stats
router.get("/stats", requireAuth, async (req, res, next) => {
  try {
    const now = new Date();
    const weekStart = new Date(startOfUtcDay(now).getTime() - 6 * DAY); // last 7 days incl. today

    const [result] = await Workout.aggregate([
      { $match: { user: req.user._id } },
      {
        $facet: {
          // Totals for the last 7 days
          weekly: [
            { $match: { date: { $gte: weekStart } } },
            {
              $group: {
                _id: null,
                workouts: { $sum: 1 },
                sets: { $sum: "$sets" },
                reps: { $sum: { $multiply: ["$sets", "$reps"] } },
                duration: { $sum: "$duration" },
              },
            },
          ],
          // Per-day breakdown for the last 7 days (for the chart)
          daily: [
            { $match: { date: { $gte: weekStart } } },
            {
              $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                workouts: { $sum: 1 },
                duration: { $sum: "$duration" },
              },
            },
            { $sort: { _id: 1 } },
          ],
          // Distinct training days (for the streak)
          activeDays: [
            { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } } } },
            { $sort: { _id: -1 } },
            { $limit: 366 },
          ],
          allTime: [{ $group: { _id: null, workouts: { $sum: 1 }, duration: { $sum: "$duration" } } }],
        },
      },
    ]);

    const weekly = result.weekly[0] || { workouts: 0, sets: 0, reps: 0, duration: 0 };
    const dailyMap = Object.fromEntries(result.daily.map((d) => [d._id, d]));
    const daily = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart.getTime() + i * DAY).toISOString().slice(0, 10);
      daily.push({ date: day, workouts: dailyMap[day]?.workouts || 0, duration: dailyMap[day]?.duration || 0 });
    }
    const allTime = result.allTime[0] || { workouts: 0, duration: 0 };

    const { height, weight } = req.user;
    const bmi = height && weight ? Number((weight / (height / 100) ** 2).toFixed(1)) : null;

    res.json({
      weekly: { workouts: weekly.workouts, sets: weekly.sets, reps: weekly.reps, duration: weekly.duration },
      daily,
      streak: computeStreak(result.activeDays.map((d) => d._id), now),
      allTime: { workouts: allTime.workouts, duration: allTime.duration },
      bmi,
    });
  } catch (e) { next(e); }
});

module.exports = router;
module.exports.computeStreak = computeStreak;
