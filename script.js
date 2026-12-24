const products = [
  { id: 1, name: "Fresh Tomatoes", category: "produce", unit: "500 g", price: 32, oldPrice: 40, icon: "🍅" },
  { id: 2, name: "Bananas", category: "produce", unit: "1 dozen", price: 55, oldPrice: 65, icon: "🍌" },
  { id: 3, name: "Cow Milk", category: "dairy", unit: "1 L pouch", price: 56, oldPrice: 60, icon: "🥛" },
  { id: 4, name: "Farm Brown Eggs", category: "dairy", unit: "6 pcs", price: 52, oldPrice: 60, icon: "🥚" },
  { id: 5, name: "Rolled Oats", category: "pantry", unit: "1 kg pack", price: 185, oldPrice: 220, icon: "🌾" },
  { id: 6, name: "Peanut Butter (Creamy)", category: "pantry", unit: "500 g jar", price: 199, oldPrice: 250, icon: "🥜" },
  { id: 7, name: "Whole Wheat Bread", category: "pantry", unit: "400 g loaf", price: 45, oldPrice: 50, icon: "🍞" },
  { id: 8, name: "Roasted Almonds", category: "snacks", unit: "250 g pack", price: 245, oldPrice: 299, icon: "🌰" }
];

const CART_STORAGE_KEY = "freshkart_cart";
const FREE_DELIVERY_THRESHOLD = 499;
const DELIVERY_FEE = 40;
const PROMO_CODES = {
  FRESH10: { rate: 0.1, label: "FRESH10 · 10% off" }
};

let cart = loadCart();
let appliedPromo = null;
let lastOrder = null;
let toastTimer;

const productGrid = document.getElementById("productGrid");
const cartBtn = document.getElementById("cartBtn");
const cartCountEl = document.getElementById("cartCount");
const cartDrawer = document.getElementById("cartDrawer");
const cartBackdrop = document.getElementById("cartBackdrop");
const closeCartBtn = document.getElementById("closeCartBtn");
const clearCartBtn = document.getElementById("clearCartBtn");
const cartDrawerCountEl = document.getElementById("cartDrawerCount");
const cartDeliveryBar = document.getElementById("cartDeliveryBar");
const cartDeliveryText = document.getElementById("cartDeliveryText");
const deliveryProgressFill = document.getElementById("deliveryProgressFill");
const cartBody = document.getElementById("cartBody");
const cartFooter = document.getElementById("cartFooter");
const promoForm = document.getElementById("promoForm");
const promoInput = document.getElementById("promoInput");
const promoMessage = document.getElementById("promoMessage");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const discountRow = document.getElementById("discountRow");
const discountLabelEl = document.getElementById("discountLabel");
const cartDiscountEl = document.getElementById("cartDiscount");
const removePromoBtn = document.getElementById("removePromoBtn");
const cartDeliveryEl = document.getElementById("cartDelivery");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const toastEl = document.getElementById("toast");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (entry) =>
        entry &&
        Number.isInteger(entry.id) &&
        Number.isInteger(entry.qty) &&
        entry.qty > 0 &&
        products.some((p) => p.id === entry.id)
    );
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage errors (e.g., private browsing restrictions)
  }
}

function getCartItems() {
  return cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.id);
      return product ? { ...product, qty: entry.qty } : null;
    })
    .filter(Boolean);
}

function getTotalItemCount() {
  return cart.reduce((sum, entry) => sum + entry.qty, 0);
}

function formatCurrency(amount) {
  return `₹${Math.round(amount)}`;
}

function renderProducts(list) {
  if (list.length === 0) {
    productGrid.innerHTML = `<p style="color:#616e7c;">No items matched your search.</p>`;
    return;
  }

  productGrid.innerHTML = list
    .map(
      (item) => `
      <div class="product-card">
        <div>
          <div class="product-img">${item.icon}</div>
          <div class="product-category">${item.category}</div>
          <div class="product-title">${item.name}</div>
          <div class="product-unit">${item.unit}</div>
        </div>
        <div class="product-footer">
          <div class="price">₹${item.price}<old>₹${item.oldPrice}</old></div>
          <button class="add-btn" type="button" data-id="${item.id}">+ Add</button>
        </div>
      </div>
    `
    )
    .join("");
}

function renderCart() {
  const items = getCartItems();
  const totalCount = getTotalItemCount();

  cartCountEl.textContent = totalCount;
  cartDrawerCountEl.textContent = `(${totalCount})`;

  if (lastOrder && items.length === 0) {
    clearCartBtn.hidden = true;
    cartDeliveryBar.hidden = true;
    cartFooter.hidden = true;
    cartBody.innerHTML = `
      <div class="cart-confirmation">
        <div class="cart-confirmation-icon">✅</div>
        <h3>Order Placed!</h3>
        <div class="order-ref">Order #${lastOrder.id}</div>
        <p>${lastOrder.count} item${lastOrder.count === 1 ? "" : "s"} totaling <strong>${formatCurrency(lastOrder.total)}</strong> will be delivered shortly.</p>
        <button type="button" class="btn-primary" data-action="continue-shopping">Continue Shopping</button>
      </div>
    `;
    return;
  }

  if (items.length === 0) {
    clearCartBtn.hidden = true;
    cartDeliveryBar.hidden = true;
    cartFooter.hidden = true;
    cartBody.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <h3>Your cart is empty</h3>
        <p>Add fresh vegetables, dairy, pantry staples, or snacks to get started.</p>
        <a href="#products" class="btn-primary" data-action="continue-shopping">Browse Products</a>
      </div>
    `;
    return;
  }

  clearCartBtn.hidden = false;
  cartDeliveryBar.hidden = false;
  cartFooter.hidden = false;

  cartBody.innerHTML = items
    .map(
      (item) => `
      <div class="cart-item">
        <div class="cart-item-icon">${item.icon}</div>
        <div class="cart-item-details">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-meta">${item.unit} &middot; ${formatCurrency(item.price)} each</div>
          <div class="cart-item-controls">
            <div class="qty-stepper">
              <button type="button" class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity of ${item.name}">&minus;</button>
              <span class="qty-value" aria-live="polite">${item.qty}</span>
              <button type="button" class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Increase quantity of ${item.name}">+</button>
            </div>
            <button type="button" class="remove-item-btn" data-action="remove" data-id="${item.id}">Remove</button>
          </div>
        </div>
        <div class="cart-item-price">${formatCurrency(item.price * item.qty)}</div>
      </div>
    `
    )
    .join("");

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = appliedPromo ? Math.round(subtotal * PROMO_CODES[appliedPromo].rate) : 0;
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + delivery;

  const progress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  deliveryProgressFill.style.width = `${progress}%`;
  if (delivery === 0) {
    cartDeliveryText.textContent = "You've unlocked free delivery!";
  } else {
    cartDeliveryText.textContent = `Add ${formatCurrency(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery`;
  }

  cartSubtotalEl.textContent = formatCurrency(subtotal);

  if (appliedPromo) {
    discountRow.hidden = false;
    discountLabelEl.textContent = PROMO_CODES[appliedPromo].label;
    cartDiscountEl.textContent = `-${formatCurrency(discount)}`;
  } else {
    discountRow.hidden = true;
  }

  cartDeliveryEl.innerHTML =
    delivery === 0 ? `<span class="free-delivery">Free</span>` : formatCurrency(delivery);
  cartTotalEl.textContent = formatCurrency(total);
}

function setPromoMessage(text, type) {
  if (!text) {
    promoMessage.hidden = true;
    promoMessage.textContent = "";
    promoMessage.className = "promo-message";
    return;
  }
  promoMessage.hidden = false;
  promoMessage.textContent = text;
  promoMessage.className = `promo-message ${type}`;
}

function openCart() {
  cartDrawer.classList.add("open");
  cartBackdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  cartBackdrop.setAttribute("aria-hidden", "false");
  cartBtn.setAttribute("aria-expanded", "true");
  document.body.classList.add("cart-open");
  closeCartBtn.focus();
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartBackdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  cartBackdrop.setAttribute("aria-hidden", "true");
  cartBtn.setAttribute("aria-expanded", "false");
  document.body.classList.remove("cart-open");
  if (lastOrder) {
    lastOrder = null;
    renderCart();
  }
  cartBtn.focus();
}

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  lastOrder = null;
  const existing = cart.find((entry) => entry.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }

  saveCart();
  renderCart();
  showToast(`${product.name} added to cart`);
}

function updateQuantity(productId, delta) {
  const index = cart.findIndex((entry) => entry.id === productId);
  if (index === -1) return;

  const product = products.find((p) => p.id === productId);
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
    if (product) showToast(`${product.name} removed from cart`);
  }

  if (cart.length === 0) {
    appliedPromo = null;
    setPromoMessage("", "");
    promoInput.value = "";
  }

  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  const product = products.find((p) => p.id === productId);
  cart = cart.filter((entry) => entry.id !== productId);
  if (cart.length === 0) {
    appliedPromo = null;
    setPromoMessage("", "");
    promoInput.value = "";
  }
  saveCart();
  renderCart();
  if (product) showToast(`${product.name} removed from cart`);
}

function clearCart() {
  cart = [];
  appliedPromo = null;
  lastOrder = null;
  promoInput.value = "";
  setPromoMessage("", "");
  saveCart();
  renderCart();
  showToast("Cart cleared");
}

function handleCheckout() {
  const items = getCartItems();
  if (items.length === 0) return;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = appliedPromo ? Math.round(subtotal * PROMO_CODES[appliedPromo].rate) : 0;
  const delivery = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal - discount + delivery;
  const count = getTotalItemCount();
  const orderId = `FK-${String(Math.floor(100000 + Math.random() * 900000))}`;

  lastOrder = { id: orderId, count, total };
  cart = [];
  appliedPromo = null;
  promoInput.value = "";
  setPromoMessage("", "");
  saveCart();
  renderCart();
  showToast(`Order #${orderId} placed!`);
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2000);
}

// Event delegation for Add to Cart buttons
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-btn");
  if (!btn) return;
  const productId = Number(btn.getAttribute("data-id"));
  addToCart(productId);
});

// Cart drawer open/close handlers
cartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);
clearCartBtn.addEventListener("click", clearCart);
checkoutBtn.addEventListener("click", handleCheckout);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cartDrawer.classList.contains("open")) {
    closeCart();
  }
});

// Event delegation inside cart drawer body
cartBody.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;

  const action = target.getAttribute("data-action");
  const productId = Number(target.getAttribute("data-id"));

  if (action === "increase") {
    updateQuantity(productId, 1);
  } else if (action === "decrease") {
    updateQuantity(productId, -1);
  } else if (action === "remove") {
    removeFromCart(productId);
  } else if (action === "continue-shopping") {
    closeCart();
  }
});

// Promo code handlers
promoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const code = promoInput.value.trim().toUpperCase();
  if (!code) {
    setPromoMessage("Please enter a promo code.", "error");
    return;
  }
  if (!PROMO_CODES[code]) {
    setPromoMessage("Invalid promo code. Try FRESH10 for 10% off.", "error");
    return;
  }
  appliedPromo = code;
  promoInput.value = code;
  setPromoMessage(`Code ${code} applied — 10% off your order!`, "success");
  renderCart();
});

removePromoBtn.addEventListener("click", () => {
  appliedPromo = null;
  promoInput.value = "";
  setPromoMessage("", "");
  renderCart();
});

// Category filter clicks
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const category = btn.getAttribute("data-category");
    const filtered =
      category === "all"
        ? products
        : products.filter((p) => p.category === category);
    renderProducts(filtered);
  });
});

// Search submit
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const query = searchInput.value.trim().toLowerCase();
  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
  );
  renderProducts(filtered);
});

// Initial render
renderProducts(products);
renderCart();