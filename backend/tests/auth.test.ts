import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app";

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

afterEach(async () => {
  for (const key of Object.keys(mongoose.connection.collections)) {
    await mongoose.connection.collections[key].deleteMany({});
  }
});

describe("POST /api/v1/auth/register", () => {
  it("creates a user and returns tokens", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ email: "user@test.com", password: "supersecret123", displayName: "Test" });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe("user@test.com");
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.refreshToken).toBeTruthy();
  });

  it("rejects duplicates with 409", async () => {
    await request(app).post("/api/v1/auth/register").send({ email: "u@t.com", password: "supersecret123" });
    const res = await request(app).post("/api/v1/auth/register").send({ email: "u@t.com", password: "supersecret123" });
    expect(res.status).toBe(409);
  });
});

describe("POST /api/v1/auth/login", () => {
  it("returns 401 on bad credentials", async () => {
    await request(app).post("/api/v1/auth/register").send({ email: "x@t.com", password: "supersecret123" });
    const res = await request(app).post("/api/v1/auth/login").send({ email: "x@t.com", password: "wrong-pass" });
    expect(res.status).toBe(401);
  });
});

describe("POST /api/v1/auth/anonymous", () => {
  it("issues a session for a device token", async () => {
    const res = await request(app).post("/api/v1/auth/anonymous").send({ deviceToken: "device-xyz-123" });
    expect(res.status).toBe(200);
    expect(res.body.user.anonymous).toBe(true);
    expect(res.body.accessToken).toBeTruthy();
  });
});
