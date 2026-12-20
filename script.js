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

let cartCount = 0;
let toastTimer;

const productGrid = document.getElementById("productGrid");
const cartCountEl = document.getElementById("cartCount");
const toastEl = document.getElementById("toast");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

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
          <button class="add-btn" data-name="${item.name}">+ Add</button>
        </div>
      </div>
    `
    )
    .join("");
}

function addToCart(itemName) {
  cartCount++;
  cartCountEl.textContent = cartCount;
  showToast(`${itemName} added to cart`);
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
  if (e.target.classList.contains("add-btn")) {
    const itemName = e.target.getAttribute("data-name");
    addToCart(itemName);
  }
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