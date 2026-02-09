const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/category.controller");

// GET ALL CATEGORIES (public)
router.get("/", categoryController.getAll);

// GET ONE CATEGORY (public)
router.get("/:id", categoryController.getById);

module.exports = router;
