import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import { CLIENT_ORIGIN, DIST_DIR, HOST, PORT } from "./config.js";
import productsRouter from "./routes/products.js";
import cartRouter from "./routes/cart.js";
import promoRouter from "./routes/promo.js";
import ordersRouter from "./routes/orders.js";

const app = express();

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api", productsRouter);
app.use("/api/cart", cartRouter);
app.use("/api/promo", promoRouter);
app.use("/api/orders", ordersRouter);

// Return JSON 404 for unknown API endpoints
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

// Serve built frontend when dist/ exists (single-port production mode)
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) {
      return next();
    }
    return res.sendFile(path.join(DIST_DIR, "index.html"));
  });
}

// Centralized error handler
app.use((err, _req, res, _next) => {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON request body." });
  }
  console.error("Server error:", err);
  return res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, HOST, () => {
  console.log(`FreshKart API server running on http://localhost:${PORT}`);
});
