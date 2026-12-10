import mongoose from "mongoose";

const cartLineSchema = new mongoose.Schema(
  { productId: { type: String, required: true }, qty: { type: Number, required: true, min: 1 } },
  { _id: false }
);

const recentSchema = new mongoose.Schema(
  { productId: { type: String, required: true }, at: { type: Date, default: Date.now } },
  { _id: false }
);

const addressSchema = new mongoose.Schema(
  {
    name: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    line1: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    pincode: { type: String, default: "" },
    label: { type: String, default: "Home" },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true },
    items: [cartLineSchema],
    totalQty: { type: Number, default: 0 },
    subtotal: { type: Number, default: 0 },
    gst: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    status: { type: String, default: "placed" },
    paymentId: { type: String, default: "" },
    razorpayOrderId: { type: String, default: "" },
    address: { type: addressSchema, default: undefined },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    phone: { type: String, unique: true, sparse: true },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    googleId: { type: String, unique: true, sparse: true },
    name: { type: String, default: "" },
    cart: { type: [cartLineSchema], default: [] },
    wishlist: { type: [String], default: [] },
    recentViews: { type: [recentSchema], default: [] },
    addresses: { type: [addressSchema], default: [] },
    orders: { type: [orderSchema], default: [] },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
