import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  CART_STORAGE_KEY,
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  PROMO_CODES,
  products
} from "../data/products";

const CartContext = createContext(null);

function loadInitialCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (entry) =>
        entry &&
        Number.isInteger(entry.id) &&
        Number.isInteger(entry.qty) &&
        entry.qty > 0 &&
        products.some((product) => product.id === entry.id)
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoFeedback, setPromoFeedback] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [toast, setToast] = useState({ message: "", visible: false });
  const toastTimerRef = useRef(null);
  const cartBtnRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors (e.g., private browsing restrictions)
    }
  }, [cart]);

  useEffect(() => {
    document.body.classList.toggle("cart-open", isCartOpen);
    return () => {
      document.body.classList.remove("cart-open");
    };
  }, [isCartOpen]);

  useEffect(() => {
    return () => {
      clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message) => {
    setToast({ message, visible: true });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2000);
  }, []);

  const resetPromo = useCallback(() => {
    setAppliedPromo(null);
    setPromoFeedback(null);
  }, []);

  const items = useMemo(() => {
    return cart
      .map((entry) => {
        const product = products.find((p) => p.id === entry.id);
        return product ? { ...product, qty: entry.qty } : null;
      })
      .filter(Boolean);
  }, [cart]);

  const totalCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.qty, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items]
  );

  const discount = useMemo(() => {
    if (!appliedPromo || !PROMO_CODES[appliedPromo]) return 0;
    return Math.round(subtotal * PROMO_CODES[appliedPromo].rate);
  }, [appliedPromo, subtotal]);

  const delivery = items.length === 0 ? 0 : subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + delivery;
  const deliveryProgress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));

  const getItemQty = useCallback(
    (productId) => cart.find((entry) => entry.id === productId)?.qty ?? 0,
    [cart]
  );

  const openCart = useCallback(() => {
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
    setLastOrder(null);
    cartBtnRef.current?.focus();
  }, []);

  const addToCart = useCallback(
    (productId) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;

      setLastOrder(null);
      setCart((prev) => {
        const existing = prev.find((entry) => entry.id === productId);
        if (existing) {
          return prev.map((entry) =>
            entry.id === productId ? { ...entry, qty: entry.qty + 1 } : entry
          );
        }
        return [...prev, { id: productId, qty: 1 }];
      });
      showToast(`${product.name} added to cart`);
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId, delta) => {
      const product = products.find((p) => p.id === productId);
      let removed = false;

      setCart((prev) => {
        const next = prev
          .map((entry) => {
            if (entry.id !== productId) return entry;
            const nextQty = entry.qty + delta;
            if (nextQty <= 0) {
              removed = true;
              return null;
            }
            return { ...entry, qty: nextQty };
          })
          .filter(Boolean);

        if (next.length === 0) {
          setAppliedPromo(null);
          setPromoFeedback(null);
        }
        return next;
      });

      if (removed && product) {
        showToast(`${product.name} removed from cart`);
      }
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    (productId) => {
      const product = products.find((p) => p.id === productId);
      setCart((prev) => {
        const next = prev.filter((entry) => entry.id !== productId);
        if (next.length === 0) {
          setAppliedPromo(null);
          setPromoFeedback(null);
        }
        return next;
      });
      if (product) {
        showToast(`${product.name} removed from cart`);
      }
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setLastOrder(null);
    resetPromo();
    showToast("Cart cleared");
  }, [resetPromo, showToast]);

  const applyPromoCode = useCallback((rawCode) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      setPromoFeedback({ type: "error", message: "Please enter a promo code." });
      return false;
    }
    if (!PROMO_CODES[code]) {
      setPromoFeedback({
        type: "error",
        message: "Invalid promo code. Try FRESH10 for 10% off."
      });
      return false;
    }
    setAppliedPromo(code);
    setPromoFeedback({
      type: "success",
      message: `Code ${code} applied — 10% off your order!`
    });
    return true;
  }, []);

  const placeOrder = useCallback(() => {
    if (items.length === 0) return;

    const orderId = `FK-${String(Math.floor(100000 + Math.random() * 900000))}`;
    setLastOrder({ id: orderId, count: totalCount, total });
    setCart([]);
    resetPromo();
    showToast(`Order #${orderId} placed!`);
  }, [items.length, resetPromo, showToast, total, totalCount]);

  const value = useMemo(
    () => ({
      items,
      totalCount,
      subtotal,
      discount,
      delivery,
      total,
      deliveryProgress,
      appliedPromo,
      promoFeedback,
      isCartOpen,
      lastOrder,
      toast,
      cartBtnRef,
      getItemQty,
      openCart,
      closeCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyPromoCode,
      removePromo: resetPromo,
      placeOrder
    }),
    [
      items,
      totalCount,
      subtotal,
      discount,
      delivery,
      total,
      deliveryProgress,
      appliedPromo,
      promoFeedback,
      isCartOpen,
      lastOrder,
      toast,
      getItemQty,
      openCart,
      closeCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyPromoCode,
      resetPromo,
      placeOrder
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
