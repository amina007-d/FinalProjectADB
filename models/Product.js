const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  comment: String,
  createdAt: Date
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
    price: { type: Number, required: true },
    stockQuantity: { type: Number, default: 0 },
    isAvailable: { type: Boolean, default: true },
    description: { type: String, default: "" },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true
    },
    specifications: { type: mongoose.Schema.Types.Mixed, default: {} },
    reviews: [reviewSchema]
  },
  { timestamps: true }
);

// 🔹 Compound index
// ускоряет запросы вида:
// find({ categoryId }).sort({ price })
productSchema.index({ categoryId: 1, price: 1 });

// 🔹 Частый поиск по имени
productSchema.index({ name: 1 });

module.exports = mongoose.model("Product", productSchema);
