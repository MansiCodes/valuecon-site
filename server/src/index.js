import "dotenv/config";
import cors from "cors";
import express from "express";
import morgan from "morgan";
import { connectDb } from "./db.js";
import authRoutes from "./routes/auth.js";
import shopRoutes from "./routes/shop.js";
import chatRoutes from "./routes/chat.js";

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "valuecon-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/shop", shopRoutes);
app.use("/api/chat", chatRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

try {
  await connectDb(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/valuecon");
} catch (err) {
  console.error("[db] MongoDB connection failed.");
  console.error("    Start local MongoDB, or set MONGODB_URI to MongoDB Atlas in server/.env");
  console.error("   ", err.message);
  process.exit(1);
}

app.listen(port, () => {
  console.log(`[api] http://localhost:${port}`);
});
