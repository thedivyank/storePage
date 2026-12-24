import { Router } from "express";
import { PROMO_CODES } from "../config.js";

const router = Router();

router.post("/validate", (req, res) => {
  const rawCode = typeof req.body?.code === "string" ? req.body.code : "";
  const code = rawCode.trim().toUpperCase();
  const subtotal = Number(req.body?.subtotal) || 0;

  if (!code) {
    return res.status(400).json({ valid: false, error: "Please enter a promo code." });
  }
  if (!Object.hasOwn(PROMO_CODES, code)) {
    return res
      .status(400)
      .json({ valid: false, error: "Invalid promo code. Try FRESH10 for 10% off." });
  }

  const promo = PROMO_CODES[code];
  const discount = subtotal > 0 ? Math.round(subtotal * promo.rate) : 0;

  return res.json({
    valid: true,
    code,
    rate: promo.rate,
    label: promo.label,
    discount,
    message: `Code ${code} applied — ${promo.description}!`
  });
});

export default router;
