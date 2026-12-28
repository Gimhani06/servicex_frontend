
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-brand">
          <h2>ServiceX</h2>
          <p>
            Your trusted marketplace for discovering
            services and products.
          </p>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/services">Browse Services</Link>
          <Link to="/products">Browse Products</Link>
        </div>

        <div className="footer-links">
          <h3>Account</h3>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/assistant">Assistant</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} ServiceX.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
