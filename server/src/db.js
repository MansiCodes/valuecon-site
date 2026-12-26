import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import mongoose from "mongoose";

const dataDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.data/mongo");
let embedded = null;

async function startLocalMongo() {
  // Fallback when no MongoDB is installed: run an embedded one, data kept in server/.data
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  fs.mkdirSync(dataDir, { recursive: true });
  embedded = await MongoMemoryServer.create({
    instance: { dbPath: dataDir, storageEngine: "wiredTiger", port: 27018 },
  });
  return embedded.getUri("valuecon");
}

export async function connectDb(uri) {
  mongoose.set("strictQuery", true);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    console.log("[db] connected to", uri.replace(/\/\/.*@/, "//***@"));
  } catch (err) {
    console.warn("[db] MongoDB not reachable (" + err.message + ")");
    console.warn("[db] starting embedded MongoDB (first run downloads it, then data persists in server/.data)...");
    await mongoose.connect(await startLocalMongo());
    console.log("[db] connected to embedded MongoDB");
  }
}

export async function disconnectDb() {
  await mongoose.disconnect();
  if (embedded) await embedded.stop({ doCleanup: false });
  embedded = null;
}
