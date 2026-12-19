const { app, request, createUser, auth } = require("./helpers");
const { computeStreak } = require("../routes/dashboardRoutes");

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (n) => new Date(Date.now() - n * DAY).toISOString();

describe("GET /api/dashboard/stats", () => {
  it("requires authentication", async () => {
    expect((await request(app).get("/api/dashboard/stats")).status).toBe(401);
  });

  it("returns zeros for a new user", async () => {
    const { token } = await createUser({ height: 180, weight: 81 });
    const res = await request(app).get("/api/dashboard/stats").set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.weekly).toEqual({ workouts: 0, sets: 0, reps: 0, duration: 0 });
    expect(res.body.streak).toBe(0);
    expect(res.body.daily).toHaveLength(7);
    expect(res.body.bmi).toBe(25);
  });

  it("aggregates weekly totals, streak and only the user's own workouts", async () => {
    const { token } = await createUser();
    const other = await createUser();
    const add = (t, w) => request(app).post("/api/workouts").set(auth(t)).send(w);

    await add(token, { exercise: "Squats", sets: 4, reps: 10, duration: 30, date: daysAgo(0) });
    await add(token, { exercise: "Push Ups", sets: 3, reps: 15, duration: 20, date: daysAgo(0) });
    await add(token, { exercise: "Run", sets: 1, reps: 1, duration: 25, date: daysAgo(1) });
    await add(token, { exercise: "Plank", sets: 2, reps: 1, duration: 5, date: daysAgo(2) });
    await add(token, { exercise: "Old", sets: 5, reps: 5, duration: 60, date: daysAgo(20) }); // outside week
    await add(other.token, { exercise: "Other", sets: 9, reps: 9, duration: 99, date: daysAgo(0) });

    const res = await request(app).get("/api/dashboard/stats").set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.weekly).toEqual({ workouts: 4, sets: 10, reps: 4 * 10 + 3 * 15 + 1 + 2, duration: 80 });
    expect(res.body.streak).toBe(3);
    expect(res.body.allTime).toEqual({ workouts: 5, duration: 140 });
    expect(res.body.daily.reduce((s, d) => s + d.duration, 0)).toBe(80);
  });
});

describe("computeStreak", () => {
  const now = new Date("2026-12-18T10:00:00Z");
  it("counts consecutive days ending today", () => {
    expect(computeStreak(["2026-12-18", "2026-12-17", "2026-12-16", "2026-12-14"], now)).toBe(3);
  });
  it("keeps the streak if the last workout was yesterday", () => {
    expect(computeStreak(["2026-12-17", "2026-12-16"], now)).toBe(2);
  });
  it("is 0 if the last workout was 2+ days ago", () => {
    expect(computeStreak(["2026-12-15"], now)).toBe(0);
  });
});
