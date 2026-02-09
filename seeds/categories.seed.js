require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/Category");

const categories = [
  { slug: "smartphones", name: "Smartphones & Phones", description: "Mobile phones and smartphones" },
  { slug: "wearables", name: "Gadgets & Wearables", description: "Smart watches and wearable devices" },
  { slug: "audio", name: "Audio Devices", description: "Headphones and audio equipment" },
  { slug: "tablets", name: "Tablets & E-books", description: "Tablets and electronic books" },
  { slug: "accessories", name: "Accessories", description: "Accessories for phones and computers" },
  { slug: "smart-home", name: "Smart Home", description: "Smart home devices" }
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Category.deleteMany();
  await Category.insertMany(categories);

  console.log("Categories seeded");
  process.exit();
})();
