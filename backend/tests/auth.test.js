const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { app, request, createUser, auth } = require("./helpers");

describe("POST /api/auth/signup", () => {
  it("creates a user, returns a JWT and never the password", async () => {
    const { res } = await createUser({ email: "New@Example.com" });
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe("new@example.com");
    expect(res.body.user).not.toHaveProperty("password");
    expect(JSON.stringify(res.body)).not.toMatch(/\$2[aby]\$/);
  });

  it("stores a bcrypt hash, not the plain password", async () => {
    await createUser({ email: "hash@example.com", password: "plainpass" });
    const doc = await User.findOne({ email: "hash@example.com" }).select("+password");
    expect(doc.password).not.toBe("plainpass");
    expect(doc.password).toMatch(/^\$2[aby]\$10\$/);
  });

  it("rejects missing / invalid fields with 400", async () => {
    const res = await request(app).post("/api/auth/signup").send({ email: "bad", password: "1" });
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(
      expect.arrayContaining(["Name is required", "Email is invalid", "Password must be at least 6 characters"])
    );
  });

  it("rejects out-of-range height with 400", async () => {
    const { res } = await createUser({ height: 5 });
    expect(res.status).toBe(400);
  });

  it("returns 409 for a duplicate email (case-insensitive)", async () => {
    await createUser({ email: "dup@example.com" });
    const { res } = await createUser({ email: "DUP@example.com" });
    expect(res.status).toBe(409);
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await request(app).post("/api/auth/signup").set("Content-Type", "application/json").send("{bad");
    expect(res.status).toBe(400);
  });
});

describe("POST /api/auth/login", () => {
  it("logs in with correct credentials", async () => {
    await createUser({ email: "login@example.com", password: "secret123" });
    const res = await request(app).post("/api/auth/login").send({ email: "LOGIN@example.com", password: "secret123" });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty("password");
    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(payload.exp).toBeGreaterThan(payload.iat); // token has an expiry
  });

  it("returns 401 for a wrong password and for an unknown email (same message)", async () => {
    await createUser({ email: "wp@example.com" });
    const wrong = await request(app).post("/api/auth/login").send({ email: "wp@example.com", password: "nope123" });
    const unknown = await request(app).post("/api/auth/login").send({ email: "ghost@example.com", password: "nope123" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it("returns 400 when fields are missing", async () => {
    const res = await request(app).post("/api/auth/login").send({});
    expect(res.status).toBe(400);
  });
});

describe("GET/PUT /api/auth/me (protected)", () => {
  it("returns 401 without a token", async () => {
    expect((await request(app).get("/api/auth/me")).status).toBe(401);
  });

  it("returns 401 for an invalid token", async () => {
    expect((await request(app).get("/api/auth/me").set(auth("garbage"))).status).toBe(401);
  });

  it("returns 401 for an expired token", async () => {
    const { user } = await createUser();
    const expired = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: -10 });
    const res = await request(app).get("/api/auth/me").set(auth(expired));
    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Token expired");
  });

  it("returns 401 for a token signed with another secret", async () => {
    const { user } = await createUser();
    const forged = jwt.sign({ id: user.id }, "attacker-secret");
    expect((await request(app).get("/api/auth/me").set(auth(forged))).status).toBe(401);
  });

  it("returns the current user without the password", async () => {
    const { token, body } = await createUser();
    const res = await request(app).get("/api/auth/me").set(auth(token));
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(body.email);
    expect(res.body.user).not.toHaveProperty("password");
  });

  it("updates the profile and keeps the password intact", async () => {
    const { token, body } = await createUser();
    const res = await request(app).put("/api/auth/me").set(auth(token)).send({ goal: "Gain Strength", weight: 70 });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ goal: "Gain Strength", weight: 70 });
    const login = await request(app).post("/api/auth/login").send({ email: body.email, password: body.password });
    expect(login.status).toBe(200);
  });

  it("rejects an invalid profile update with 400", async () => {
    const { token } = await createUser();
    const res = await request(app).put("/api/auth/me").set(auth(token)).send({ weight: -5 });
    expect(res.status).toBe(400);
  });
});
