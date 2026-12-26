import mongoose from "mongoose";

/**
 * Admin-managed product layer on top of the built-in catalogue shipped with the site.
 * A doc either overrides/creates a product by `id`, or (deleted: true) hides it.
 */
const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, trim: true },
    title: { type: String, default: "" },
    category: { type: String, default: "" },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    gallery: { type: [String], default: [] },
    video: { type: String, default: "" },
    price: { type: Number, default: 0, min: 0 },
    features: { type: [String], default: [] },
    stock: { type: Number, default: null },
    active: { type: Boolean, default: true },
    deleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Product = mongoose.model("Product", productSchema);
