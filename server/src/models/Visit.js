import mongoose from "mongoose";

const visitSchema = new mongoose.Schema({
  visitorId: { type: String, required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  path: { type: String, default: "/" },
  referrer: { type: String, default: "" },
  device: { type: String, default: "desktop" },
  browser: { type: String, default: "" },
  at: { type: Date, default: Date.now },
});

visitSchema.index({ at: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 });

export const Visit = mongoose.model("Visit", visitSchema);
