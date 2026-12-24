export default function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>FreshKart</h4>
            <p>
              Your neighborhood online grocery store for fresh food and everyday household needs.
            </p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul>
              <li>
                <a href="#">Home</a>
              </li>
              <li>
                <a href="#products">Categories</a>
              </li>
              <li>
                <a href="#features">Offers</a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Customer Care</h4>
            <ul>
              <li>
                <a href="#features">Help Center</a>
              </li>
              <li>
                <a href="#features">Delivery Areas</a>
              </li>
              <li>
                <a href="#features">Return Policy</a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <p>support@freshkart.in</p>
            <p>Mon–Sun, 7:00 AM – 11:00 PM</p>
          </div>
        </div>
        <div className="footer-bottom">
          &copy; {new Date().getFullYear()} FreshKart Mart. Fresh groceries, delivered daily.
        </div>
      </div>
    </footer>
  );
}
