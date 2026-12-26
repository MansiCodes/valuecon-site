import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

/** Boots the real Express app against a throwaway in-memory MongoDB on a random port. */
export async function startTestApi() {
  process.env.JWT_SECRET = "test-secret";
  process.env.UPLOADS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "valuecon-uploads-"));
  delete process.env.SMTP_HOST;

  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri("test"));

  const { createApp } = await import("../src/app.js");
  const { signToken } = await import("../src/middleware/auth.js");
  const { User } = await import("../src/models/User.js");
  const server = createApp({ logRequests: false }).listen(0);
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}/api`;

  async function call(pathname, { token, method = "GET", body } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const res = await fetch(base + pathname, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json().catch(() => null), headers: res.headers };
  }

  let seq = 0;
  async function makeUser(fields = {}) {
    seq += 1;
    const user = await User.create({ email: `user${seq}-${Date.now()}@test.com`, name: `User ${seq}`, ...fields });
    return { user, token: signToken(user) };
  }

  async function stop() {
    await new Promise((r) => server.close(r));
    await mongoose.disconnect();
    await mongod.stop();
    fs.rmSync(process.env.UPLOADS_DIR, { recursive: true, force: true });
  }

  return { base, call, makeUser, stop, User };
}

export const TINY_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
