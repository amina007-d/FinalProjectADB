const Order = require("../models/Order");

exports.getTopProducts = async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { status: { $in: ["paid", "shipped"] } } },

      { $unwind: "$items" },

      {
        $group: {
          _id: "$items.productId",
          totalSold: { $sum: "$items.quantity" }
        }
      },

      { $sort: { totalSold: -1 } },
      { $limit: 10 },

      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product"
        }
      },

      {
        $unwind: {
          path: "$product",
          preserveNullAndEmptyArrays: true
        }
      },

      {
        $project: {
          _id: 0,
          productId: "$_id",
          productName: { $ifNull: ["$product.name", "(deleted product)"] },
          totalSold: 1
        }
      }
    ]);

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
