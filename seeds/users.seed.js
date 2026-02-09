require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { faker } = require("@faker-js/faker");
const User = require("../models/User");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await User.deleteMany();

  const users = [];

  // admin
  users.push({
    fullName: "Admin User",
    email: "admin@shop.kz",
    password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
    role: "admin",
    isActive: true
  });


  for (let i = 0; i < 9; i++) {
    users.push({
      fullName: faker.person.fullName(),
      email: faker.internet.email(),
      password: await bcrypt.hash(process.env.DEFAULT_USER_PASSWORD, 10),
      role: "user",
      isActive: true
    });
  }

  await User.insertMany(users);
 
  console.log("Users seeded");
  process.exit();
})();
