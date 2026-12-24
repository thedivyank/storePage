import { auth } from "../firebase";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

async function apiRequest(path, options = {}, { requireAuthToken = false } = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (requireAuthToken) {
    const currentUser = auth?.currentUser;
    if (!currentUser) {
      const err = new Error("Please sign in with Google to continue.");
      err.status = 401;
      throw err;
    }
    const idToken = await currentUser.getIdToken();
    headers.Authorization = `Bearer ${idToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const error = new Error(data?.error || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  if (!isJson) {
    throw new Error("Backend API returned non-JSON response.");
  }

  return data;
}

export function fetchCatalog() {
  return Promise.all([apiRequest("/products"), apiRequest("/categories")]);
}

export function fetchCart() {
  return apiRequest("/cart", {}, { requireAuthToken: true });
}

export function addCartItem(productId, qty = 1) {
  return apiRequest(
    "/cart/items",
    {
      method: "POST",
      body: JSON.stringify({ productId, qty })
    },
    { requireAuthToken: true }
  );
}

export function updateCartItemQty(productId, qty) {
  return apiRequest(
    `/cart/items/${productId}`,
    {
      method: "PATCH",
      body: JSON.stringify({ qty })
    },
    { requireAuthToken: true }
  );
}

export function removeCartItem(productId) {
  return apiRequest(
    `/cart/items/${productId}`,
    {
      method: "DELETE"
    },
    { requireAuthToken: true }
  );
}

export function clearServerCart() {
  return apiRequest(
    "/cart",
    {
      method: "DELETE"
    },
    { requireAuthToken: true }
  );
}

export function applyServerPromo(code) {
  return apiRequest(
    "/cart/promo",
    {
      method: "POST",
      body: JSON.stringify({ code })
    },
    { requireAuthToken: true }
  );
}

export function removeServerPromo() {
  return apiRequest(
    "/cart/promo",
    {
      method: "DELETE"
    },
    { requireAuthToken: true }
  );
}

export function createOrder() {
  return apiRequest(
    "/orders",
    {
      method: "POST",
      body: JSON.stringify({})
    },
    { requireAuthToken: true }
  );
}

export function fetchOrders() {
  return apiRequest("/orders", {}, { requireAuthToken: true });
}
