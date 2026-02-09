const Order = require("../models/Order");
const Product = require("../models/Product");

exports.create = async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Order items are required" });
    }

    let totalPrice = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          message: `Product not found: ${item.productId}`
        });
      }

      if (product.stockQuantity < item.quantity) {
        return res.status(400).json({
          message: `Not enough stock for product: ${product.name}`
        });
      }

      const itemTotal = product.price * item.quantity;
      totalPrice += itemTotal;

      orderItems.push({
        productId: product._id,
        quantity: item.quantity,
        price: product.price
      });

      product.stockQuantity -= item.quantity;
      await product.save();
    }

    const order = await Order.create({
      userId: req.user.userId,
      items: orderItems,
      totalPrice
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.userId })
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.markAllPaid = async (req, res) => {
  try {
    const result = await Order.updateMany(
      { status: "pending" },
      { $set: { status: "paid" } }
    );

    res.json({
      message: "Orders updated",
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.body.status } },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteCancelled = async (req, res) => {
  try {
    const result = await Order.deleteMany({ status: "cancelled" });

    res.json({
      message: "Cancelled orders deleted",
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: "Order deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.payOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.userId.toString() !== req.user.userId) {
      return res.status(403).json({ message: "You can pay only your own order" });
    }

    if (order.status !== "pending") {
      return res.status(400).json({
        message: `Order cannot be paid (current status: ${order.status})`
      });
    }

    order.status = "paid";
    await order.save();

    res.json({
      message: "Order paid successfully",
      order
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
