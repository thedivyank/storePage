export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <span className="hero-tag">Express 20-Min Delivery</span>
          <h1>Fresh groceries &amp; daily essentials, delivered fast.</h1>
          <p>
            Handpicked vegetables, dairy, pantry staples, and snacks straight from local farms and
            trusted brands to your doorstep.
          </p>
          <div className="hero-buttons">
            <a href="#products" className="btn-primary">
              Start Shopping
            </a>
            <a href="#features" className="btn-outline">
              Why FreshKart?
            </a>
          </div>
        </div>

        <div className="hero-card">
          <div className="icon-display" aria-hidden="true">
            🥗
          </div>
          <h3>Weekly Fresh Box</h3>
          <p>Seasonal fruits, leafy greens, and kitchen essentials bundled for your week.</p>
          <span className="badge-save">Flat 20% Off Today</span>
        </div>
      </div>
    </section>
  );
}
