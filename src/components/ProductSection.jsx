import { useMemo } from "react";
import { categories as defaultCategories, products as defaultProducts } from "../data/products";
import ProductCard from "./ProductCard";

export default function ProductSection({
  products = defaultProducts,
  categories = defaultCategories,
  selectedCategory,
  searchQuery,
  onCategoryChange,
  onResetFilters
}) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "all" || product.category === selectedCategory;
      const matchesSearch =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery) ||
        product.unit.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, normalizedQuery]);

  return (
    <section id="products">
      <div className="container">
        <div className="section-header">
          <h2>Popular Essentials</h2>
          <div className="category-filters" id="filterContainer" role="group" aria-label="Filter by category">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={`filter-btn${selectedCategory === category.id ? " active" : ""}`}
                aria-pressed={selectedCategory === category.id}
                onClick={() => onCategoryChange(category.id)}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {(normalizedQuery || selectedCategory !== "all") && (
          <div className="filter-status">
            <span>
              Showing {filteredProducts.length} item{filteredProducts.length === 1 ? "" : "s"}
              {normalizedQuery ? ` for “${searchQuery.trim()}”` : ""}
            </span>
            <button type="button" className="reset-filters-btn" onClick={onResetFilters}>
              Reset filters
            </button>
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div className="no-results">
            <p>No items matched your search or selected category.</p>
            <button type="button" className="btn-outline" onClick={onResetFilters}>
              Show all products
            </button>
          </div>
        ) : (
          <div className="product-grid" id="productGrid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
