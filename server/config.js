import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const PORT = Number(process.env.PORT) || 8080;
export const HOST = process.env.K_SERVICE ? "0.0.0.0" : "127.0.0.1";
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "*";

export const FREE_DELIVERY_THRESHOLD = 499;
export const DELIVERY_FEE = 40;
export const MAX_ITEM_QTY = 99;

export const PROMO_CODES = {
  FRESH10: {
    rate: 0.1,
    label: "FRESH10 · 10% off",
    description: "10% off your order"
  }
};

export const DATA_DIR = path.join(__dirname, "data");
export const SEED_PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
export const DIST_DIR = path.resolve(__dirname, "..", "dist");
