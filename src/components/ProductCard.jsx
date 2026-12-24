import { useCart } from "../context/CartContext";
import { formatCurrency } from "../data/products";

export default function ProductCard({ product }) {
  const { getItemQty, addToCart, updateQuantity } = useCart();
  const qty = getItemQty(product.id);

  return (
    <article className="product-card" data-product-id={product.id}>
      <div>
        <div className="product-img" aria-hidden="true">
          {product.icon}
        </div>
        <div className="product-category">{product.category}</div>
        <h3 className="product-title">{product.name}</h3>
        <div className="product-unit">{product.unit}</div>
      </div>

      <div className="product-footer">
        <div className="price">
          {formatCurrency(product.price)}
          <del className="old-price">{formatCurrency(product.oldPrice)}</del>
        </div>

        {qty === 0 ? (
          <button
            className="add-btn"
            type="button"
            id={`add-btn-${product.id}`}
            onClick={() => addToCart(product.id)}
          >
            + Add
          </button>
        ) : (
          <div className="card-qty-stepper" aria-label={`Quantity controls for ${product.name}`}>
            <button
              type="button"
              className="card-qty-btn"
              onClick={() => updateQuantity(product.id, -1)}
              aria-label={`Decrease quantity of ${product.name}`}
            >
              &minus;
            </button>
            <span className="card-qty-value" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              className="card-qty-btn"
              onClick={() => updateQuantity(product.id, 1)}
              aria-label={`Increase quantity of ${product.name}`}
            >
              +
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
