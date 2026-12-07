
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-slate-950 text-white">

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-14">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div>
            <h2 className="text-3xl font-bold text-blue-400">
              Eye Sight.
            </h2>

            <p className="text-gray-400 mt-5 leading-7">
              Discover premium eyewear designed for
              comfort, confidence and timeless style.
              See the world differently with Eye Sight.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-5">
              Quick Links
            </h3>

            <div className="flex flex-col gap-3 text-gray-400">

              <Link to="/" className="hover:text-blue-400">
                Home
              </Link>

              <Link to="/eyeglasses" className="hover:text-blue-400">
                Eyeglasses
              </Link>

              <Link to="/sunglasses" className="hover:text-blue-400">
                Sunglasses
              </Link>

              <Link to="/wishlist" className="hover:text-blue-400">
                Wishlist
              </Link>

              <Link to="/cart" className="hover:text-blue-400">
                Shopping Cart
              </Link>

            </div>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-lg font-bold mb-5">
              Customer Service
            </h3>

            <div className="flex flex-col gap-3 text-gray-400">

              <Link to="/dashboard" className="hover:text-blue-400">
                My Account
              </Link>

              <Link to="/orders" className="hover:text-blue-400">
                My Orders
              </Link>

              <Link to="/login" className="hover:text-blue-400">
                Login
              </Link>

              <Link to="/register" className="hover:text-blue-400">
                Create Account
              </Link>

            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-bold mb-5">
              Contact Us
            </h3>

            <div className="text-gray-400 space-y-3">

              <p>
                Email: support@eyesight.com
              </p>

              <p>
                Phone: +91 98765 43210
              </p>

              <p>
                India
              </p>

            </div>
          </div>

        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 mt-12 pt-7 text-center text-gray-500">

          <p>
            © {new Date().getFullYear()} Eye Sight. All rights reserved.
          </p>

          <p className="mt-2 text-sm">
            Designed with care for better vision.
          </p>

        </div>

      </div>
    </footer>
  );
}

export default Footer;
