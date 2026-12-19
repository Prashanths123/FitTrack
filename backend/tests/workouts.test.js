const { app, request, createUser, auth } = require("./helpers");

const valid = { exercise: "Squats", sets: 4, reps: 12, duration: 30 };

describe("Workout CRUD", () => {
  let token;
  beforeEach(async () => {
    ({ token } = await createUser());
  });

  it("requires authentication on every route", async () => {
    const id = "64b000000000000000000000";
    const results = await Promise.all([
      request(app).get("/api/workouts"),
      request(app).post("/api/workouts").send(valid),
      request(app).get(`/api/workouts/${id}`),
      request(app).put(`/api/workouts/${id}`).send({ reps: 1 }),
      request(app).delete(`/api/workouts/${id}`),
    ]);
    results.forEach((r) => expect(r.status).toBe(401));
  });

  it("creates, lists, gets, updates and deletes a workout", async () => {
    const created = await request(app).post("/api/workouts").set(auth(token)).send(valid);
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject(valid);
    const id = created.body._id;

    const list = await request(app).get("/api/workouts").set(auth(token));
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const one = await request(app).get(`/api/workouts/${id}`).set(auth(token));
    expect(one.status).toBe(200);
    expect(one.body.exercise).toBe("Squats");

    const updated = await request(app).put(`/api/workouts/${id}`).set(auth(token)).send({ reps: 15 });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ reps: 15, sets: 4 });

    const del = await request(app).delete(`/api/workouts/${id}`).set(auth(token));
    expect(del.status).toBe(200);
    expect((await request(app).get(`/api/workouts/${id}`).set(auth(token))).status).toBe(404);
  });

  it.each([
    [{ ...valid, exercise: "" }, "Exercise is required"],
    [{ ...valid, sets: 0 }, "Sets must be between 1 and 100"],
    [{ ...valid, reps: 2.5 }, "Reps must be a whole number"],
    [{ ...valid, duration: "abc" }, "Duration must be a number"],
    [{ exercise: "Run" }, "Sets is required"],
  ])("rejects invalid workout %j with 400", async (body, message) => {
    const res = await request(app).post("/api/workouts").set(auth(token)).send(body);
    expect(res.status).toBe(400);
    expect(res.body.errors).toContain(message);
  });

  it("rejects an invalid update with 400", async () => {
    const { body } = await request(app).post("/api/workouts").set(auth(token)).send(valid);
    const res = await request(app).put(`/api/workouts/${body._id}`).set(auth(token)).send({ sets: -1 });
    expect(res.status).toBe(400);
  });

  it("returns 400 for a malformed id", async () => {
    const res = await request(app).get("/api/workouts/not-an-id").set(auth(token));
    expect(res.status).toBe(400);
  });

  it("ignores a client-supplied user field", async () => {
    const other = await createUser();
    const res = await request(app)
      .post("/api/workouts")
      .set(auth(token))
      .send({ ...valid, user: other.user.id });
    expect(res.status).toBe(201);
    const otherList = await request(app).get("/api/workouts").set(auth(other.token));
    expect(otherList.body).toHaveLength(0);
  });
});

describe("Workout ownership", () => {
  it("prevents users from reading, updating or deleting other users' workouts", async () => {
    const alice = await createUser({ name: "Alice" });
    const bob = await createUser({ name: "Bob" });
    const { body: aliceWorkout } = await request(app).post("/api/workouts").set(auth(alice.token)).send(valid);
    const url = `/api/workouts/${aliceWorkout._id}`;

    expect((await request(app).get(url).set(auth(bob.token))).status).toBe(404);
    expect((await request(app).put(url).set(auth(bob.token)).send({ reps: 99 })).status).toBe(404);
    expect((await request(app).delete(url).set(auth(bob.token))).status).toBe(404);

    const bobList = await request(app).get("/api/workouts").set(auth(bob.token));
    expect(bobList.body).toHaveLength(0);

    // Alice's workout is untouched
    const still = await request(app).get(url).set(auth(alice.token));
    expect(still.status).toBe(200);
    expect(still.body.reps).toBe(12);
  });
});
