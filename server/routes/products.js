import { Router } from "express";
import { getCategories, getProductById, getProducts } from "../store/db.js";

const router = Router();

router.get("/categories", async (_req, res, next) => {
  try {
    const categories = await getCategories();
    return res.json({ categories });
  } catch (err) {
    return next(err);
  }
});

router.get("/products", async (req, res, next) => {
  try {
    const category =
      typeof req.query.category === "string" ? req.query.category.trim().toLowerCase() : "all";
    const search =
      typeof req.query.search === "string" ? req.query.search.trim().toLowerCase() : "";

    const allProducts = await getProducts();
    const filtered = allProducts.filter((product) => {
      const matchesCategory = !category || category === "all" || product.category === category;
      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search) ||
        product.unit.toLowerCase().includes(search);
      return matchesCategory && matchesSearch;
    });

    return res.json({ products: filtered, total: filtered.length });
  } catch (err) {
    return next(err);
  }
});

router.get("/products/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const product = await getProductById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    return res.json({ product });
  } catch (err) {
    return next(err);
  }
});

export default router;
