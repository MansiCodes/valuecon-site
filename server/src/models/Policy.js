import mongoose from "mongoose";

/** Store policy page (privacy, shipping, returns…) written by a superadmin and shown at /policies/:slug. */
const policySchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    summary: { type: String, default: "" },
    /** Plain text: "## " starts a heading, "- " a bullet, blank lines separate paragraphs. */
    content: { type: String, default: "" },
    published: { type: Boolean, default: true },
    position: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Policy = mongoose.model("Policy", policySchema);
