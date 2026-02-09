const express = require("express");
const router = express.Router();
const productController = require("../controllers/product.controller");
const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

// public
router.get("/", productController.getAll);
router.get("/:id", productController.getById);

// admin only
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  productController.create
);

router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  productController.update
);

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  productController.remove
);

// advanced operations (можно тоже admin only)
router.patch(
  "/:id/decrease-stock",
  authMiddleware,
  adminMiddleware,
  productController.decreaseStock
);

router.post(
  "/:id/reviews",
  authMiddleware,
  productController.addReview
);

router.delete(
  "/:productId/reviews/:reviewId",
  authMiddleware,
  adminMiddleware,
  productController.deleteReview
);

module.exports = router;
