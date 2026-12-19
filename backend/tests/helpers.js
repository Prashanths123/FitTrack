const request = require("supertest");
const app = require("../app");

let counter = 0;

async function createUser(overrides = {}) {
  counter += 1;
  const body = {
    name: "Test User",
    email: `user${counter}_${Date.now()}@example.com`,
    password: "secret123",
    height: 170,
    weight: 65,
    ...overrides,
  };
  const res = await request(app).post("/api/auth/signup").send(body);
  return { res, token: res.body.token, user: res.body.user, body };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { app, request, createUser, auth };
