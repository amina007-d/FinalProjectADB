const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.controller");
const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/admin.middleware");

// USER routes
router.post("/", authMiddleware, orderController.create);
router.get("/my", authMiddleware, orderController.getMyOrders);

// ADMIN routes — advanced updates
router.patch(
  "/mark-paid",
  authMiddleware,
  adminMiddleware,
  orderController.markAllPaid
);

router.patch(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  orderController.updateStatus
);

// ADMIN routes — advanced deletes
router.delete(
  "/cancelled",
  authMiddleware,
  adminMiddleware,
  orderController.deleteCancelled
);

router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  orderController.remove
);

// USER — pay order
router.patch(
  "/:id/pay",
  authMiddleware,
  orderController.payOrder
);

module.exports = router;
