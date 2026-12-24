import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from "firebase/auth";
import { auth, googleProvider, isFirebaseConfigured } from "../firebase";
import { FREE_DELIVERY_THRESHOLD, products as fallbackProducts } from "../data/products";
import {
  addCartItem,
  applyServerPromo,
  clearServerCart,
  createOrder,
  fetchCart,
  removeCartItem,
  removeServerPromo,
  updateCartItemQty
} from "../services/api";

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  totalCount: 0,
  subtotal: 0,
  discount: 0,
  delivery: 0,
  total: 0,
  freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  deliveryProgress: 0,
  appliedPromo: null,
  promoLabel: null
};

const POPUP_FALLBACK_CODES = new Set([
  "auth/popup-blocked",
  "auth/popup-closed-by-user",
  "auth/cancelled-popup-request",
  "auth/unauthorized-domain"
]);

function getStandaloneUrl() {
  const url = new URL(window.location.href);
  if (url.hostname === "127.0.0.1") {
    url.hostname = "localhost";
  }
  return url.toString();
}

export function CartProvider({ children, catalogProducts = fallbackProducts }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [showOpenInBrowser, setShowOpenInBrowser] = useState(() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  });

  const [serverCart, setServerCart] = useState(EMPTY_CART);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [promoFeedback, setPromoFeedback] = useState(null);
  const [cartError, setCartError] = useState("");
  const [lastOrder, setLastOrder] = useState(null);
  const [toast, setToast] = useState({ message: "", visible: false });

  const toastTimerRef = useRef(null);
  const cartBtnRef = useRef(null);
  const standaloneUrl = useMemo(() => getStandaloneUrl(), []);

  const showToast = useCallback((message) => {
    setToast({ message, visible: true });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2200);
  }, []);

  // Redirect 127.0.0.1 to localhost so Firebase Auth Google Sign-In works locally
  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    if (currentUrl.hostname === "127.0.0.1") {
      currentUrl.hostname = "localhost";
      window.location.replace(currentUrl.toString());
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthReady(true);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAuthError("");

      if (!nextUser) {
        setServerCart(EMPTY_CART);
        setPromoFeedback(null);
        return;
      }

      try {
        const data = await fetchCart();
        setServerCart(data);
      } catch (err) {
        setCartError(err.message || "Could not load your cart.");
      }
    });

    return () => unsubscribe();
  }, []);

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

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) {
      const message = "Sign-in is available on the live Cloud Run site.";
      setAuthError(message);
      showToast(message);
      return null;
    }

    const currentUrl = new URL(window.location.href);
    if (currentUrl.hostname === "127.0.0.1") {
      currentUrl.hostname = "localhost";
      window.location.replace(currentUrl.toString());
      return null;
    }

    setAuthError("");
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      showToast(`Signed in as ${credential.user.displayName || credential.user.email}`);
      return credential.user;
    } catch (err) {
      const code = err?.code || "";
      if (POPUP_FALLBACK_CODES.has(code)) {
        setShowOpenInBrowser(true);
      }
      const message =
        code === "auth/popup-closed-by-user"
          ? "Sign-in was canceled. Please try again."
          : code === "auth/popup-blocked"
            ? "Pop-up blocked. Use Open in Browser to Sign In."
            : code === "auth/unauthorized-domain"
              ? "Sign-in domain is still propagating. Wait a moment and reload."
              : err.message || "Google Sign-In failed.";
      setAuthError(message);
      showToast(message);
      return null;
    }
  }, [showToast]);

  const signOut = useCallback(async () => {
    if (!auth) return;
    try {
      await firebaseSignOut(auth);
      setServerCart(EMPTY_CART);
      setPromoFeedback(null);
      setLastOrder(null);
      setCartError("");
      showToast("Signed out");
    } catch (err) {
      showToast(err.message || "Could not sign out");
    }
  }, [showToast]);

  const ensureAuthenticated = useCallback(async () => {
    if (auth?.currentUser) return auth.currentUser;
    return signInWithGoogle();
  }, [signInWithGoogle]);

  const getItemQty = useCallback(
    (productId) => serverCart.items.find((item) => item.id === productId)?.qty ?? 0,
    [serverCart.items]
  );

  const openCart = useCallback(() => {
    setCartError("");
    setIsCartOpen(true);
  }, []);

  const closeCart = useCallback(() => {
    setIsCartOpen(false);
    setCartError("");
    setLastOrder(null);
    cartBtnRef.current?.focus();
  }, []);

  const addToCart = useCallback(
    async (productId) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;

      const product = catalogProducts.find((p) => p.id === productId);
      setLastOrder(null);
      setCartError("");

      try {
        const updated = await addCartItem(productId, 1);
        setServerCart(updated);
        if (product) showToast(`${product.name} added to cart`);
      } catch (err) {
        setCartError(err.message);
        showToast(err.message || "Could not add item to cart");
      }
    },
    [catalogProducts, ensureAuthenticated, showToast]
  );

  const updateQuantity = useCallback(
    async (productId, delta) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;

      const product = catalogProducts.find((p) => p.id === productId);
      const currentQty = getItemQty(productId);
      const nextQty = Math.max(0, currentQty + delta);
      setCartError("");

      try {
        const updated = await updateCartItemQty(productId, nextQty);
        setServerCart(updated);
        if (updated.items.length === 0) {
          setPromoFeedback(null);
        }
        if (nextQty === 0 && product) showToast(`${product.name} removed from cart`);
      } catch (err) {
        setCartError(err.message);
        showToast(err.message || "Could not update quantity");
      }
    },
    [catalogProducts, ensureAuthenticated, getItemQty, showToast]
  );

  const removeFromCart = useCallback(
    async (productId) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return;

      const product = catalogProducts.find((p) => p.id === productId);
      setCartError("");

      try {
        const updated = await removeCartItem(productId);
        setServerCart(updated);
        if (updated.items.length === 0) {
          setPromoFeedback(null);
        }
        if (product) showToast(`${product.name} removed from cart`);
      } catch (err) {
        setCartError(err.message);
        showToast(err.message || "Could not remove item");
      }
    },
    [catalogProducts, ensureAuthenticated, showToast]
  );

  const clearCart = useCallback(async () => {
    const activeUser = await ensureAuthenticated();
    if (!activeUser) return;

    setCartError("");
    setLastOrder(null);

    try {
      const updated = await clearServerCart();
      setServerCart(updated);
      setPromoFeedback(null);
      showToast("Cart cleared");
    } catch (err) {
      setCartError(err.message);
      showToast(err.message || "Could not clear cart");
    }
  }, [ensureAuthenticated, showToast]);

  const applyPromoCode = useCallback(
    async (rawCode) => {
      const activeUser = await ensureAuthenticated();
      if (!activeUser) return false;

      const code = rawCode.trim().toUpperCase();
      setCartError("");

      try {
        const updated = await applyServerPromo(code);
        const { message, ...cartData } = updated;
        setServerCart(cartData);
        setPromoFeedback({
          type: "success",
          message: message || `Code ${code} applied — 10% off your order!`
        });
        return true;
      } catch (err) {
        setPromoFeedback({
          type: "error",
          message: err.message || "Invalid promo code. Try FRESH10 for 10% off."
        });
        return false;
      }
    },
    [ensureAuthenticated]
  );

  const removePromo = useCallback(async () => {
    const activeUser = await ensureAuthenticated();
    if (!activeUser) return;

    setCartError("");
    try {
      const updated = await removeServerPromo();
      setServerCart(updated);
      setPromoFeedback(null);
    } catch (err) {
      setCartError(err.message);
    }
  }, [ensureAuthenticated]);

  const placeOrder = useCallback(async () => {
    const activeUser = await ensureAuthenticated();
    if (!activeUser || serverCart.items.length === 0 || isSubmitting) return;

    setCartError("");
    setIsSubmitting(true);

    try {
      const { order } = await createOrder();
      setLastOrder(order);
      setServerCart(EMPTY_CART);
      setPromoFeedback(null);
      showToast(`Order #${order.id} placed!`);
    } catch (err) {
      setCartError(err.message || "Could not place order. Please try again.");
      showToast(err.message || "Order failed");
    } finally {
      setIsSubmitting(false);
    }
  }, [ensureAuthenticated, isSubmitting, serverCart.items.length, showToast]);

  const value = useMemo(
    () => ({
      user,
      authReady,
      authError,
      showOpenInBrowser,
      standaloneUrl,
      items: serverCart.items,
      totalCount: serverCart.totalCount,
      subtotal: serverCart.subtotal,
      discount: serverCart.discount,
      delivery: serverCart.delivery,
      total: serverCart.total,
      deliveryProgress: serverCart.deliveryProgress,
      freeDeliveryThreshold: serverCart.freeDeliveryThreshold ?? FREE_DELIVERY_THRESHOLD,
      appliedPromo: serverCart.appliedPromo,
      promoLabel: serverCart.promoLabel,
      promoFeedback,
      cartError,
      isCartOpen,
      isSubmitting,
      lastOrder,
      toast,
      cartBtnRef,
      signInWithGoogle,
      signOut,
      getItemQty,
      openCart,
      closeCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyPromoCode,
      removePromo,
      placeOrder
    }),
    [
      user,
      authReady,
      authError,
      showOpenInBrowser,
      standaloneUrl,
      serverCart,
      promoFeedback,
      cartError,
      isCartOpen,
      isSubmitting,
      lastOrder,
      toast,
      signInWithGoogle,
      signOut,
      getItemQty,
      openCart,
      closeCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      applyPromoCode,
      removePromo,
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
