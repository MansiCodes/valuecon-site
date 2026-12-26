import "dotenv/config";
import { createApp } from "./app.js";
import { connectDb } from "./db.js";

const port = Number(process.env.PORT || 4000);

try {
  await connectDb(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/valuecon");
} catch (err) {
  console.error("[db] MongoDB connection failed.");
  console.error("    Start local MongoDB, or set MONGODB_URI to MongoDB Atlas in server/.env");
  console.error("   ", err.message);
  process.exit(1);
}

createApp().listen(port, () => {
  console.log(`[api] http://localhost:${port}`);
});
