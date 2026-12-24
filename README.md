# FreshKart — Full-Stack Grocery Store

Built with **React 19 + Vite** (frontend) and **Node.js + Express** (backend API).

## Features

- Express REST API for products, categories, session carts, promo validation, and orders
- Server-side price, free delivery (orders above ₹499), and promo code (`FRESH10`, 10% off) calculation
- JSON file persistence (`server/data/`) with zero external database setup required
- Live search, category filtering, inline card quantity steppers, slide-over cart drawer, and checkout confirmation
- Graceful static fallback to `localStorage` when deployed without a backend (e.g. GitHub Pages)

## Local Development

Run both the Express API (`http://localhost:3001`) and Vite dev server (`http://localhost:5173`, proxying `/api` to port `3001`):

```bash
npm install

# Terminal 1 — Express backend (auto-reloads with node --watch)
npm run server:dev

# Terminal 2 — React + Vite frontend
npm run dev
```

## Single-Port Production Mode

Build the frontend and let Express serve both `/api` and `dist/` on `http://localhost:3001`:

```bash
npm run build
npm start
```

Configure `PORT`, `CLIENT_ORIGIN` (backend), or `VITE_API_BASE_URL` (frontend) via environment variables when hosting separately.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/categories` | List product categories |
| `GET` | `/api/products?category=&search=` | List/filter products |
| `GET` | `/api/products/:id` | Get a single product |
| `GET` | `/api/cart` | Get current cart & pricing summary |
| `POST` | `/api/cart/items` | Add item (`{ productId, qty }`) |
| `PATCH` | `/api/cart/items/:productId` | Update item quantity (`{ qty }`) |
| `DELETE` | `/api/cart/items/:productId` | Remove item from cart |
| `DELETE` | `/api/cart` | Clear cart |
| `POST` | `/api/cart/promo` | Apply promo code (`{ code }`) |
| `DELETE` | `/api/cart/promo` | Remove promo code |
| `POST` | `/api/promo/validate` | Validate a promo code (`{ code, subtotal }`) |
| `POST` | `/api/orders` | Create an order from the current cart |
| `GET` | `/api/orders` | List orders for the current cart session |
| `GET` | `/api/orders/:orderId` | Get a specific order |

> Cart and order sessions are scoped via the `x-cart-id` request header (managed automatically by `src/services/api.js`).

## Deployment Note

GitHub Pages (`.github/workflows/pages.yml`) hosts only the static React frontend (`dist/`). To run the Node + Express backend in production, deploy this repo to a Node.js host and set `VITE_API_BASE_URL` when building the frontend if hosted on a different origin.
