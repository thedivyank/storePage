import crypto from "node:crypto";
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  getCartRecord,
  getOrderById,
  getOrdersByOwnerId,
  getProducts,
  saveCartRecord,
  saveOrder
} from "../store/db.js";
import { buildCartSummary } from "../utils/pricing.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const orders = await getOrdersByOwnerId(req.user.uid);
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

router.get("/:orderId", async (req, res, next) => {
  try {
    const order = await getOrderById(req.params.orderId);
    if (!order || order.ownerId !== req.user.uid) {
      return res.status(404).json({ error: "Order not found." });
    }
    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const [record, products] = await Promise.all([
      getCartRecord(req.user.uid),
      getProducts()
    ]);
    const summary = buildCartSummary(record, products);

    if (summary.items.length === 0) {
      return res.status(400).json({ error: "Cannot place an order with an empty cart." });
    }

    const orderId = `FK-${crypto.randomInt(100000, 1000000)}`;
    const order = {
      id: orderId,
      ownerId: req.user.uid,
      items: summary.items,
      count: summary.totalCount,
      subtotal: summary.subtotal,
      discount: summary.discount,
      delivery: summary.delivery,
      total: summary.total,
      appliedPromo: summary.appliedPromo,
      status: "confirmed",
      createdAt: new Date().toISOString()
    };

    await saveOrder(order);
    await saveCartRecord(req.user.uid, { items: [], appliedPromo: null });

    return res.status(201).json({ order });
  } catch (err) {
    return next(err);
  }
});

export default router;
