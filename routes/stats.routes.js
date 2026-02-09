const express = require("express");
const router = express.Router();
const statsController = require("../controllers/stats.controller");

router.get("/top-products", statsController.getTopProducts);

module.exports = router;
