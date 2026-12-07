
import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../redux/slice/authSlice";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const cartItems = useSelector(
    (state) => state.cart.cartItems
  );

  const wishlistItems = useSelector(
    (state) => state.wishlist.wishlistItems
  );

  const { user, isLoggedIn } = useSelector(
    (state) => state.auth
  );

  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const wishlistCount = wishlistItems.length;

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    closeMenu();
    navigate("/login");
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Eyeglasses", path: "/eyeglasses" },
    { name: "Sunglasses", path: "/sunglasses" },
  ];

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors duration-200 ${
      isActive
        ? "text-blue-700"
        : "text-gray-600 hover:text-blue-700"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block py-2 font-semibold transition-colors ${
      isActive
        ? "text-blue-700 bg-blue-50 px-3 rounded-lg"
        : "text-gray-700 hover:text-blue-700"
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Main Navbar */}
        <div className="h-20 flex items-center justify-between">

          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenu}
            className="text-3xl font-extrabold tracking-tight text-blue-700"
          >
            Eye <span className="text-gray-900">Sight.</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">

            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                className={navLinkClass}
              >
                {link.name}
              </NavLink>
            ))}

            <NavLink
              to="/wishlist"
              className={navLinkClass}
            >
              Wishlist
              {wishlistCount > 0 && (
                <span className="ml-1.5 bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                  {wishlistCount}
                </span>
              )}
            </NavLink>

          </div>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-5">

            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `font-semibold text-sm transition ${
                  isActive
                    ? "text-blue-700"
                    : "text-gray-600 hover:text-blue-700"
                }`
              }
            >
              Cart
              <span className="ml-1.5 bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                {cartCount}
              </span>
            </NavLink>

            {isLoggedIn ? (
              <>
                <Link
                  to="/dashboard"
                  className="text-sm font-semibold text-gray-700 hover:text-blue-700 transition"
                >
                  {user?.name || "My Account"}
                </Link>

                <button
                  onClick={handleLogout}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className="text-sm font-semibold text-gray-700 hover:text-blue-700 transition"
                >
                  Login
                </NavLink>

                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition shadow-sm"
                >
                  Sign Up
                </Link>
              </>
            )}

          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden w-10 h-10 flex items-center justify-center text-2xl text-gray-800 hover:bg-blue-50 rounded-lg transition"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div
            id="mobile-navigation"
            className="lg:hidden border-t border-gray-100 py-5"
          >
            <div className="flex flex-col gap-3">

              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === "/"}
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  {link.name}
                </NavLink>
              ))}

              <NavLink
                to="/wishlist"
                onClick={closeMenu}
                className={mobileLinkClass}
              >
                Wishlist ({wishlistCount})
              </NavLink>

              <NavLink
                to="/cart"
                onClick={closeMenu}
                className={mobileLinkClass}
              >
                Cart ({cartCount})
              </NavLink>

              <div className="border-t border-gray-100 my-2" />

              {isLoggedIn ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={closeMenu}
                    className="py-2 font-semibold text-gray-700 hover:text-blue-700"
                  >
                    {user?.name || "My Account"}
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-semibold transition"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="py-2 font-semibold text-gray-700 hover:text-blue-700"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-center rounded-lg py-3 font-semibold transition"
                  >
                    Sign Up
                  </Link>
                </>
              )}

            </div>
          </div>
        )}

      </div>
    </nav>
  );
}

export default Navbar;
