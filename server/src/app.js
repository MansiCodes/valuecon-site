import cors from "cors";
import express from "express";
import morgan from "morgan";
import { uploadsDir } from "./config.js";
import adminRoutes from "./routes/admin/index.js";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";
import publicRoutes from "./routes/public.js";
import shopRoutes from "./routes/shop.js";

/** Express app without a database connection or listener, so tests can mount it directly. */
export function createApp({ logRequests = true } = {}) {
  const app = express();

  app.use(cors({ origin: true, credentials: true }));
  app.use("/api/admin/uploads", express.json({ limit: "8mb" }));
  app.use(express.json({ limit: "1mb" }));
  if (logRequests) app.use(morgan("dev"));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "valuecon-api" });
  });

  app.use("/api/uploads", express.static(uploadsDir, { maxAge: "30d" }));
  app.use("/api", publicRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/shop", shopRoutes);
  app.use("/api/chat", chatRoutes);
  app.use("/api/admin", adminRoutes);

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  });

  return app;
}
