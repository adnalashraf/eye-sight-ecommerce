
import { Link } from "react-router-dom";
import logo from "../assets/eyesight-logo.png";

function Footer() {
  const linkStyle =
    "transition-colors duration-300 hover:text-[#D8BC78]";

  return (
    <footer
      className="text-white"
      style={{ backgroundColor: "#0A2B24" }}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-14">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* Brand */}
          <div>
            <Link to="/" className="inline-block">
              <img
                src={logo}
                alt="Eye Sight Opticals"
                className="w-44 md:w-48 h-auto object-contain"
              />
            </Link>

            <div
              className="w-12 h-px mt-5 mb-5"
              style={{ backgroundColor: "#C9A961" }}
            />

            <p
              className="leading-7 text-sm"
              style={{ color: "#DDE3D6" }}
            >
              Discover premium eyewear designed for
              comfort, confidence and timeless style.
              See the world differently with Eye Sight.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3
              className="text-lg font-serif font-bold mb-5"
              style={{ color: "#C9A961" }}
            >
              Quick Links
            </h3>

            <div
              className="flex flex-col gap-3 text-sm"
              style={{ color: "#DDE3D6" }}
            >
              <Link to="/" className={linkStyle}>
                Home
              </Link>

              <Link to="/eyeglasses" className={linkStyle}>
                Eyeglasses
              </Link>

              <Link to="/sunglasses" className={linkStyle}>
                Sunglasses
              </Link>

              <Link to="/wishlist" className={linkStyle}>
                Wishlist
              </Link>

              <Link to="/cart" className={linkStyle}>
                Shopping Cart
              </Link>
            </div>
          </div>

          {/* Customer Service */}
          <div>
            <h3
              className="text-lg font-serif font-bold mb-5"
              style={{ color: "#C9A961" }}
            >
              Customer Service
            </h3>

            <div
              className="flex flex-col gap-3 text-sm"
              style={{ color: "#DDE3D6" }}
            >
              <Link to="/dashboard" className={linkStyle}>
                My Account
              </Link>

              <Link to="/orders" className={linkStyle}>
                My Orders
              </Link>

              <Link to="/login" className={linkStyle}>
                Login
              </Link>

              <Link to="/register" className={linkStyle}>
                Create Account
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3
              className="text-lg font-serif font-bold mb-5"
              style={{ color: "#C9A961" }}
            >
              Contact Us
            </h3>

            <div
              className="text-sm space-y-4"
              style={{ color: "#DDE3D6" }}
            >
              <p>
                <span
                  className="block font-semibold mb-1"
                  style={{ color: "#C9A961" }}
                >
                  Email
                </span>
                support@eyesight.com
              </p>

              <p>
                <span
                  className="block font-semibold mb-1"
                  style={{ color: "#C9A961" }}
                >
                  Phone
                </span>
                +91 98765 43210
              </p>

              <p>
                <span
                  className="block font-semibold mb-1"
                  style={{ color: "#C9A961" }}
                >
                  Location
                </span>
                India
              </p>
            </div>
          </div>

        </div>

        {/* Decorative Divider */}
        <div
          className="mt-12 mb-7 h-px"
          style={{
            background:
              "linear-gradient(to right, transparent, #C9A961, transparent)"
          }}
        />

        {/* Bottom */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">

          <p
            className="text-sm"
            style={{ color: "#DDE3D6" }}
          >
            © {new Date().getFullYear()} Eye Sight Opticals.
            All rights reserved.
          </p>

          <p
            className="text-sm"
            style={{ color: "#C9A961" }}
          >
            Designed with care for better vision.
          </p>

        </div>

      </div>
    </footer>
  );
}

export default Footer;
