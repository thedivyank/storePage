import { useCart } from "../context/CartContext";

export default function Header({ searchQuery, onSearchChange, onSearchSubmit }) {
  const { user, totalCount, isCartOpen, openCart, cartBtnRef, signInWithGoogle, signOut } =
    useCart();

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit(searchQuery);
  };

  const firstName = user?.displayName ? user.displayName.split(" ")[0] : user?.email?.split("@")[0];

  return (
    <header>
      <div className="container navbar">
        <a href="#" className="logo">
          Fresh<span>Kart</span>
        </a>

        <form className="search-box" id="searchForm" role="search" onSubmit={handleSubmit}>
          <input
            type="text"
            id="searchInput"
            placeholder="Search vegetables, dairy, snacks..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search groceries"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
          <button type="submit" className="search-submit-btn">
            Search
          </button>
        </form>

        <div className="nav-actions">
          <a href="#products" className="nav-shop-link">
            Shop
          </a>
          {user ? (
            <button
              type="button"
              className="auth-btn signed-in"
              id="signOutBtn"
              onClick={signOut}
              title={`Signed in as ${user.email || firstName}. Click to sign out.`}
            >
              {user.photoURL && (
                <img src={user.photoURL} alt="" className="auth-avatar" referrerPolicy="no-referrer" />
              )}
              <span>{firstName} · Sign out</span>
            </button>
          ) : (
            <button
              type="button"
              className="auth-btn"
              id="signInBtn"
              onClick={signInWithGoogle}
            >
              Sign in with Google
            </button>
          )}
          <button
            ref={cartBtnRef}
            className="cart-btn"
            id="cartBtn"
            type="button"
            aria-haspopup="dialog"
            aria-controls="cartDrawer"
            aria-expanded={isCartOpen}
            onClick={openCart}
          >
            Cart{" "}
            <span className="cart-count" id="cartCount" key={totalCount}>
              {totalCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
