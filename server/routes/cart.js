import { Router } from "express";
import { MAX_ITEM_QTY, PROMO_CODES } from "../config.js";
import { requireAuth } from "../middleware/auth.js";
import { getCartRecord, getProductById, getProducts, saveCartRecord } from "../store/db.js";
import { buildCartSummary } from "../utils/pricing.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const [record, products] = await Promise.all([
      getCartRecord(req.user.uid),
      getProducts()
    ]);
    return res.json(buildCartSummary(record, products));
  } catch (err) {
    return next(err);
  }
});

router.post("/items", async (req, res, next) => {
  try {
    const productId = Number(req.body?.productId);
    const qty = req.body?.qty === undefined ? 1 : Number(req.body.qty);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: "Valid integer productId is required." });
    }
    if (!Number.isInteger(qty) || qty <= 0 || qty > MAX_ITEM_QTY) {
      return res.status(400).json({ error: `Quantity must be between 1 and ${MAX_ITEM_QTY}.` });
    }

    const product = await getProductById(productId);
    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    const [record, products] = await Promise.all([
      getCartRecord(req.user.uid),
      getProducts()
    ]);
    const existing = record.items.find((entry) => entry.productId === productId);
    if (existing) {
      existing.qty = Math.min(MAX_ITEM_QTY, existing.qty + qty);
    } else {
      record.items.push({ productId, qty });
    }

    await saveCartRecord(req.user.uid, record);
    return res.status(201).json(buildCartSummary(record, products));
  } catch (err) {
    return next(err);
  }
});

router.patch("/items/:productId", async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const qty = Number(req.body?.qty);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: "Invalid product ID." });
    }
    if (!Number.isInteger(qty) || qty < 0 || qty > MAX_ITEM_QTY) {
      return res.status(400).json({ error: `Quantity must be between 0 and ${MAX_ITEM_QTY}.` });
    }

    const [record, products] = await Promise.all([
      getCartRecord(req.user.uid),
      getProducts()
    ]);
    const index = record.items.findIndex((entry) => entry.productId === productId);
    if (index === -1) {
      return res.status(404).json({ error: "Item not found in cart." });
    }

    if (qty === 0) {
      record.items.splice(index, 1);
    } else {
      record.items[index].qty = qty;
    }

    if (record.items.length === 0) {
      record.appliedPromo = null;
    }

    await saveCartRecord(req.user.uid, record);
    return res.json(buildCartSummary(record, products));
  } catch (err) {
    return next(err);
  }
});

router.delete("/items/:productId", async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const [record, products] = await Promise.all([
      getCartRecord(req.user.uid),
      getProducts()
    ]);
    record.items = record.items.filter((entry) => entry.productId !== productId);
    if (record.items.length === 0) {
      record.appliedPromo = null;
    }

    await saveCartRecord(req.user.uid, record);
    return res.json(buildCartSummary(record, products));
  } catch (err) {
    return next(err);
  }
});

router.delete("/", async (req, res, next) => {
  try {
    const [cleared, products] = await Promise.all([
      saveCartRecord(req.user.uid, { items: [], appliedPromo: null }),
      getProducts()
    ]);
    return res.json(buildCartSummary(cleared, products));
  } catch (err) {
    return next(err);
  }
});

router.post("/promo", async (req, res, next) => {
  try {
    const rawCode = typeof req.body?.code === "string" ? req.body.code : "";
    const code = rawCode.trim().toUpperCase();

    if (!code) {
      return res.status(400).json({ error: "Please enter a promo code." });
    }
    if (!Object.hasOwn(PROMO_CODES, code)) {
      return res.status(400).json({ error: "Invalid promo code. Try FRESH10 for 10% off." });
    }

    const [record, products] = await Promise.all([
      getCartRecord(req.user.uid),
      getProducts()
    ]);
    if (record.items.length === 0) {
      return res.status(400).json({ error: "Add items to your cart before applying a promo code." });
    }

    record.appliedPromo = code;
    await saveCartRecord(req.user.uid, record);
    return res.json({
      ...buildCartSummary(record, products),
      message: `Code ${code} applied — ${PROMO_CODES[code].description}!`
    });
  } catch (err) {
    return next(err);
  }
});

router.delete("/promo", async (req, res, next) => {
  try {
    const [record, products] = await Promise.all([
      getCartRecord(req.user.uid),
      getProducts()
    ]);
    record.appliedPromo = null;
    await saveCartRecord(req.user.uid, record);
    return res.json(buildCartSummary(record, products));
  } catch (err) {
    return next(err);
  }
});

export default router;
