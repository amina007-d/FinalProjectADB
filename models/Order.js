const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product"
  },
  quantity: Number,
  price: Number
});

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    items: [orderItemSchema],
    totalPrice: Number,
    status: {
      type: String,
      enum: ["pending", "paid", "shipped"],
      default: "pending"
    }
  },
  { timestamps: true }
);

// 🔹 Compound index
// ускоряет:
// find({ userId }).sort({ createdAt: -1 })
orderSchema.index({ userId: 1, createdAt: -1 });

// 🔹 Для агрегаций по статусу
orderSchema.index({ status: 1 });

module.exports = mongoose.model("Order", orderSchema);
