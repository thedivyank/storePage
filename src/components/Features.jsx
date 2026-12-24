import { features } from "../data/products";

export default function Features() {
  return (
    <section className="features" id="features">
      <div className="container features-grid">
        {features.map((feature) => (
          <div className="feature-item" key={feature.id}>
            <div className="feature-icon" aria-hidden="true">
              {feature.icon}
            </div>
            <div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
