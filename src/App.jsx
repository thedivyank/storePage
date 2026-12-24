import { useEffect, useState } from "react";
import { CartProvider } from "./context/CartContext";
import { categories as fallbackCategories, products as fallbackProducts } from "./data/products";
import { fetchCatalog } from "./services/api";
import AnnouncementBar from "./components/AnnouncementBar";
import Header from "./components/Header";
import Hero from "./components/Hero";
import ProductSection from "./components/ProductSection";
import Features from "./components/Features";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import Toast from "./components/Toast";

export default function App() {
  const [products, setProducts] = useState(fallbackProducts);
  const [categories, setCategories] = useState(fallbackCategories);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCatalog() {
      try {
        const [productsRes, categoriesRes] = await fetchCatalog();
        if (!active) return;
        if (Array.isArray(productsRes?.products)) {
          setProducts(productsRes.products);
        }
        if (Array.isArray(categoriesRes?.categories)) {
          setCategories(categoriesRes.categories);
        }
      } catch {
        // Keep local catalog fallback when running without backend (e.g. static GitHub Pages)
      }
    }

    loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
  };

  const handleSearchSubmit = (value) => {
    setSearchQuery(value);
    const section = document.getElementById("products");
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleResetFilters = () => {
    setSelectedCategory("all");
    setSearchQuery("");
  };

  return (
    <CartProvider catalogProducts={products}>
      <AnnouncementBar />
      <Header
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onSearchSubmit={handleSearchSubmit}
      />
      <main>
        <Hero />
        <ProductSection
          products={products}
          categories={categories}
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          onCategoryChange={handleCategoryChange}
          onResetFilters={handleResetFilters}
        />
        <Features />
      </main>
      <Footer />
      <CartDrawer />
      <Toast />
    </CartProvider>
  );
}
