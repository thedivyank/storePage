export const products = [
  { id: 1, name: "Fresh Tomatoes", category: "produce", unit: "500 g", price: 32, oldPrice: 40, icon: "🍅" },
  { id: 2, name: "Bananas", category: "produce", unit: "1 dozen", price: 55, oldPrice: 65, icon: "🍌" },
  { id: 3, name: "Cow Milk", category: "dairy", unit: "1 L pouch", price: 56, oldPrice: 60, icon: "🥛" },
  { id: 4, name: "Farm Brown Eggs", category: "dairy", unit: "6 pcs", price: 52, oldPrice: 60, icon: "🥚" },
  { id: 5, name: "Rolled Oats", category: "pantry", unit: "1 kg pack", price: 185, oldPrice: 220, icon: "🌾" },
  { id: 6, name: "Peanut Butter (Creamy)", category: "pantry", unit: "500 g jar", price: 199, oldPrice: 250, icon: "🥜" },
  { id: 7, name: "Whole Wheat Bread", category: "pantry", unit: "400 g loaf", price: 45, oldPrice: 50, icon: "🍞" },
  { id: 8, name: "Roasted Almonds", category: "snacks", unit: "250 g pack", price: 245, oldPrice: 299, icon: "🌰" }
];

export const categories = [
  { id: "all", label: "All" },
  { id: "produce", label: "Fruits & Veg" },
  { id: "dairy", label: "Dairy & Eggs" },
  { id: "pantry", label: "Pantry" },
  { id: "snacks", label: "Snacks" }
];

export const features = [
  {
    id: "delivery",
    icon: "🚚",
    title: "Same-Day Delivery",
    description: "Delivered to your door within 20 to 40 minutes."
  },
  {
    id: "fresh",
    icon: "🌿",
    title: "Farm Fresh Quality",
    description: "Daily quality checks on all fruits and vegetables."
  },
  {
    id: "checkout",
    icon: "💳",
    title: "Easy Checkout",
    description: "Pay via UPI, cards, net banking, or cash on delivery."
  },
  {
    id: "returns",
    icon: "↩️",
    title: "No-Questions Returns",
    description: "Instant refund or replacement on damaged items."
  }
];

export const FREE_DELIVERY_THRESHOLD = 499;
export const DELIVERY_FEE = 40;
export const CART_STORAGE_KEY = "freshkart_cart";

export const PROMO_CODES = {
  FRESH10: { rate: 0.1, label: "FRESH10 · 10% off" }
};

export function formatCurrency(amount) {
  return `₹${Math.round(amount)}`;
}
