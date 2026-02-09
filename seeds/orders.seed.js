require("dotenv").config();
const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Order.deleteMany();

  const users = await User.find({ role: "user" });
  const products = await Product.find();

  const orders = [];

  for (let i = 0; i < 12; i++) {
    const user = faker.helpers.arrayElement(users);
    const itemsCount = faker.number.int({ min: 1, max: 3 });

    const items = [];
    let totalPrice = 0;

    for (let j = 0; j < itemsCount; j++) {
      const product = faker.helpers.arrayElement(products);
      const quantity = faker.number.int({ min: 1, max: 2 });

      items.push({
        productId: product._id,
        quantity,
        price: product.price
      });

      totalPrice += product.price * quantity;
    }

    orders.push({
      userId: user._id,
      items,
      totalPrice,
      status: "CONFIRMED",
      payment: {
        method: "CARD",
        status: "SUCCESS"
      }
    });
  }

  await Order.insertMany(orders);

  console.log("Orders seeded");
  process.exit();
})();
