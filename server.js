require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

require("./models/Category");
require("./models/Product");
require("./models/User");
require("./models/Order");

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () =>
      console.log("Server running on port " + process.env.PORT)
    );
  })
  .catch(console.error);

