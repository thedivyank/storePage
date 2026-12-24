import { useEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext";
import { PROMO_CODES, formatCurrency } from "../data/products";

export default function CartDrawer() {
  const {
    user,
    authError,
    showOpenInBrowser,
    standaloneUrl,
    items,
    totalCount,
    subtotal,
    discount,
    delivery,
    total,
    deliveryProgress,
    freeDeliveryThreshold,
    appliedPromo,
    promoLabel,
    promoFeedback,
    cartError,
    isCartOpen,
    isSubmitting,
    lastOrder,
    signInWithGoogle,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyPromoCode,
    removePromo,
    placeOrder
  } = useCart();

  const [promoInput, setPromoInput] = useState("");
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!isCartOpen) return;

    closeBtnRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        closeCart();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCartOpen, closeCart]);

  useEffect(() => {
    if (appliedPromo) {
      setPromoInput(appliedPromo);
    } else if (items.length === 0) {
      setPromoInput("");
    }
  }, [appliedPromo, items.length]);

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    applyPromoCode(promoInput);
  };

  const handleRemovePromo = () => {
    setPromoInput("");
    removePromo();
  };

  return (
    <>
      <div
        className={`cart-backdrop${isCartOpen ? " open" : ""}`}
        id="cartBackdrop"
        aria-hidden={!isCartOpen}
        onClick={closeCart}
      />
      <aside
        className={`cart-drawer${isCartOpen ? " open" : ""}`}
        id="cartDrawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cartDrawerTitle"
        aria-hidden={!isCartOpen}
      >
        <div className="cart-drawer-header">
          <h2 id="cartDrawerTitle">
            Your Cart{" "}
            <span className="cart-drawer-count" id="cartDrawerCount">
              ({totalCount})
            </span>
          </h2>
          <div className="cart-header-actions">
            {user && items.length > 0 && (
              <button
                type="button"
                className="cart-clear-btn"
                id="clearCartBtn"
                onClick={clearCart}
              >
                Clear
              </button>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              className="cart-close-btn"
              id="closeCartBtn"
              aria-label="Close cart"
              onClick={closeCart}
            >
              &times;
            </button>
          </div>
        </div>

        {user && items.length > 0 && (
          <div className="cart-delivery-bar" id="cartDeliveryBar">
            <p id="cartDeliveryText">
              {delivery === 0
                ? "You've unlocked free delivery!"
                : `Add ${formatCurrency(freeDeliveryThreshold - subtotal)} more for free delivery`}
            </p>
            <div className="delivery-progress">
              <div
                className="delivery-progress-fill"
                id="deliveryProgressFill"
                style={{ width: `${deliveryProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="cart-drawer-body" id="cartBody">
          {!user ? (
            <div className="cart-empty">
              <div className="cart-empty-icon" aria-hidden="true">
                🛒
              </div>
              <h3>Sign in to save your cart</h3>
              <p>Sign in with Google to add groceries, apply promo codes, and place orders.</p>
              <button type="button" className="btn-primary" onClick={signInWithGoogle}>
                Sign in with Google
              </button>
              {authError && (
                <p className="promo-message error" role="alert">
                  {authError}
                </p>
              )}
              {showOpenInBrowser && (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="open-browser-link"
                >
                  Open in Browser to Sign In
                </a>
              )}
            </div>
          ) : lastOrder && items.length === 0 ? (
            <div className="cart-confirmation">
              <div className="cart-confirmation-icon" aria-hidden="true">
                ✅
              </div>
              <h3>Order Placed!</h3>
              <div className="order-ref">Order #{lastOrder.id}</div>
              <p>
                {lastOrder.count} item{lastOrder.count === 1 ? "" : "s"} totaling{" "}
                <strong>{formatCurrency(lastOrder.total)}</strong> will be delivered shortly.
              </p>
              <button type="button" className="btn-primary" onClick={closeCart}>
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon" aria-hidden="true">
                🛒
              </div>
              <h3>Your cart is empty</h3>
              <p>Add fresh vegetables, dairy, pantry staples, or snacks to get started.</p>
              <a href="#products" className="btn-primary" onClick={closeCart}>
                Browse Products
              </a>
            </div>
          ) : (
            items.map((item) => (
              <div className="cart-item" key={item.id}>
                <div className="cart-item-icon" aria-hidden="true">
                  {item.icon}
                </div>
                <div className="cart-item-details">
                  <div className="cart-item-title">{item.name}</div>
                  <div className="cart-item-meta">
                    {item.unit} &middot; {formatCurrency(item.price)} each
                  </div>
                  <div className="cart-item-controls">
                    <div className="qty-stepper">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                      >
                        &minus;
                      </button>
                      <span className="qty-value" aria-live="polite">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="remove-item-btn"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="cart-item-price">{formatCurrency(item.price * item.qty)}</div>
              </div>
            ))
          )}
        </div>

        {user && items.length > 0 && (
          <div className="cart-drawer-footer" id="cartFooter">
            <form className="promo-form" id="promoForm" onSubmit={handlePromoSubmit}>
              <input
                type="text"
                id="promoInput"
                placeholder="Promo code (e.g. FRESH10)"
                autoComplete="off"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                aria-label="Promo code"
              />
              <button type="submit" id="applyPromoBtn">
                Apply
              </button>
            </form>

            {promoFeedback && (
              <p className={`promo-message ${promoFeedback.type}`} id="promoMessage">
                {promoFeedback.message}
              </p>
            )}

            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span id="cartSubtotal">{formatCurrency(subtotal)}</span>
              </div>

              {appliedPromo && (promoLabel || PROMO_CODES[appliedPromo]) && (
                <div className="summary-row discount-row" id="discountRow">
                  <span>
                    Discount ({promoLabel || PROMO_CODES[appliedPromo].label}){" "}
                    <button
                      type="button"
                      className="remove-promo-btn"
                      id="removePromoBtn"
                      onClick={handleRemovePromo}
                    >
                      Remove
                    </button>
                  </span>
                  <span id="cartDiscount">-{formatCurrency(discount)}</span>
                </div>
              )}

              <div className="summary-row">
                <span>Delivery</span>
                <span id="cartDelivery">
                  {delivery === 0 ? (
                    <span className="free-delivery">Free</span>
                  ) : (
                    formatCurrency(delivery)
                  )}
                </span>
              </div>

              <div className="summary-row total-row">
                <span>Total</span>
                <span id="cartTotal">{formatCurrency(total)}</span>
              </div>
            </div>

            {cartError && (
              <p className="promo-message error" role="alert">
                {cartError}
              </p>
            )}

            <button
              type="button"
              className="btn-primary checkout-btn"
              id="checkoutBtn"
              disabled={isSubmitting}
              onClick={placeOrder}
            >
              {isSubmitting ? "Placing Order..." : "Proceed to Checkout"}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
