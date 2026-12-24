import fs from "node:fs";
import { SEED_PRODUCTS_FILE } from "../config.js";
import { adminDb } from "../firebase.js";

const CATEGORIES_COL = "categories";
const PRODUCTS_COL = "products";
const CARTS_COL = "carts";
const ORDERS_COL = "orders";

let seedPromise = null;

function readSeedCatalog() {
  const raw = fs.readFileSync(SEED_PRODUCTS_FILE, "utf8");
  return JSON.parse(raw);
}

export async function ensureCatalogSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const [categoriesSnap, productsSnap] = await Promise.all([
        adminDb.collection(CATEGORIES_COL).limit(1).get(),
        adminDb.collection(PRODUCTS_COL).limit(1).get()
      ]);

      if (!categoriesSnap.empty && !productsSnap.empty) {
        return;
      }

      const seed = readSeedCatalog();
      const batch = adminDb.batch();

      if (categoriesSnap.empty) {
        seed.categories.forEach((category, index) => {
          const ref = adminDb.collection(CATEGORIES_COL).doc(category.id);
          batch.set(ref, {
            id: category.id,
            label: category.label,
            sortOrder: index
          });
        });
      }

      if (productsSnap.empty) {
        seed.products.forEach((product) => {
          const ref = adminDb.collection(PRODUCTS_COL).doc(String(product.id));
          batch.set(ref, {
            id: product.id,
            name: product.name,
            category: product.category,
            unit: product.unit,
            price: product.price,
            oldPrice: product.oldPrice,
            icon: product.icon
          });
        });
      }

      await batch.commit();
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }

  return seedPromise;
}

export async function getCategories() {
  await ensureCatalogSeeded();
  const snap = await adminDb.collection(CATEGORIES_COL).orderBy("sortOrder", "asc").get();
  return snap.docs.map((doc) => {
    const data = doc.data();
    return { id: data.id, label: data.label };
  });
}

export async function getProducts() {
  await ensureCatalogSeeded();
  const snap = await adminDb.collection(PRODUCTS_COL).orderBy("id", "asc").get();
  return snap.docs.map((doc) => doc.data());
}

export async function getProductById(id) {
  await ensureCatalogSeeded();
  const doc = await adminDb.collection(PRODUCTS_COL).doc(String(id)).get();
  return doc.exists ? doc.data() : null;
}

export async function getCartRecord(userId) {
  const doc = await adminDb.collection(CARTS_COL).doc(userId).get();
  if (!doc.exists) {
    return { ownerId: userId, items: [], appliedPromo: null };
  }
  const data = doc.data();
  return {
    ownerId: userId,
    items: Array.isArray(data.items) ? data.items : [],
    appliedPromo: typeof data.appliedPromo === "string" ? data.appliedPromo : null
  };
}

export async function saveCartRecord(userId, record) {
  const next = {
    ownerId: userId,
    items: Array.isArray(record.items) ? record.items : [],
    appliedPromo: record.appliedPromo ?? null,
    updatedAt: new Date().toISOString()
  };
  await adminDb.collection(CARTS_COL).doc(userId).set(next);
  return next;
}

export async function getOrdersByOwnerId(ownerId) {
  const snap = await adminDb
    .collection(ORDERS_COL)
    .where("ownerId", "==", ownerId)
    .get();
  return snap.docs
    .map((doc) => doc.data())
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export async function getOrderById(orderId) {
  const doc = await adminDb.collection(ORDERS_COL).doc(orderId).get();
  return doc.exists ? doc.data() : null;
}

export async function saveOrder(order) {
  await adminDb.collection(ORDERS_COL).doc(order.id).set(order);
  return order;
}
