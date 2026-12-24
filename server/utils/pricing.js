import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, PROMO_CODES } from "../config.js";

export function buildCartSummary(rawCart, products) {
  const safeEntries = Array.isArray(rawCart?.items) ? rawCart.items : [];

  const items = safeEntries
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      if (!product || !Number.isInteger(entry.qty) || entry.qty <= 0) {
        return null;
      }
      return {
        ...product,
        qty: entry.qty,
        lineTotal: product.price * entry.qty
      };
    })
    .filter(Boolean);

  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  const promoKey =
    items.length > 0 && rawCart?.appliedPromo && Object.hasOwn(PROMO_CODES, rawCart.appliedPromo)
      ? rawCart.appliedPromo
      : null;

  const promoMeta = promoKey ? PROMO_CODES[promoKey] : null;
  const discount = promoMeta ? Math.round(subtotal * promoMeta.rate) : 0;
  const delivery = items.length === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + delivery;
  const deliveryProgress =
    items.length === 0 ? 0 : Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  return {
    items,
    totalCount,
    subtotal,
    discount,
    delivery,
    total,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    deliveryProgress,
    appliedPromo: promoKey,
    promoLabel: promoMeta ? promoMeta.label : null
  };
}
