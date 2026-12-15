
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  FaHeart,
  FaShoppingCart,
  FaShoppingBag,
  FaUserCircle,
  FaChevronDown,
} from "react-icons/fa";
import toast from "react-hot-toast";

import { logout } from "../redux/slice/authSlice";
import { setCartItems } from "../redux/slice/cartSlice";
import { setWishlistItems } from "../redux/slice/wishlistSlice";

import logo from "../assets/eyesight-logo.png";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showAccount, setShowAccount] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const { cartItems = [] } = useSelector((state) => state.cart);
  const { wishlistItems = [] } = useSelector((state) => state.wishlist);
  const { user, isLoggedIn } = useSelector((state) => state.auth);
const cartCount = cartItems.length;

  const wishlistCount = wishlistItems.length;

  const handleLogoutClick = () => {
    setShowAccount(false);
    setShowLogoutModal(true);
  };

  // Clear Redux and local session only.
  // Do not delete cart or wishlist records from JSON Server.
  const confirmLogout = () => {
    dispatch(setCartItems([]));
    dispatch(setWishlistItems([]));
    dispatch(logout());

    setShowLogoutModal(false);

    toast.success("Logged out successfully!");

    navigate("/login");
  };

  const linkStyle =
    "text-[#F6F3EA] hover:text-[#C9A961] transition-colors duration-200 font-medium";

  const iconStyle =
    "flex items-center gap-1 text-xl text-[#F6F3EA] hover:text-[#C9A961] transition-colors duration-200";

  const buttonStyle =
    "bg-[#C9A961] text-[#0F3D33] hover:bg-[#D8BC78] px-5 py-2 rounded-full font-semibold transition-all duration-200";

  return (
    <>
      {/* Top Bar */}
      <div className="bg-[#0A2B24] px-3 py-2 text-center text-xs tracking-wider text-[#F6F3EA] md:text-sm">
        EYE SIGHT | Premium Eyewear for Every Vision
      </div>

      {/* Navbar */}
      <nav className="bg-[#0F3D33] px-4 py-4 shadow-lg md:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="shrink-0">
            <img
              src={logo}
              alt="Eye Sight Opticals"
              className="h-auto w-40 object-contain md:w-48"
            />
          </Link>

          {/* Navigation Links */}
          <div className="flex flex-wrap items-center gap-4 md:gap-6">
            <Link to="/" className={linkStyle}>
              Home
            </Link>

            <Link to="/products" className={linkStyle}>
              Products
            </Link>
          </div>

          {/* Wishlist, Cart and Account */}
          <div className="flex flex-wrap items-center gap-4">

            {/* Wishlist */}
            <Link
              to="/wishlist"
              title="Wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              className={iconStyle}
            >
              <FaHeart />
              <span className="text-sm font-semibold">
                {wishlistCount}
              </span>
            </Link>

            {/* Shopping Cart */}
            <Link
              to="/cart"
              title="Cart"
              aria-label={`Cart, ${cartCount} items`}
              className={iconStyle}
            >
              <FaShoppingCart />
              <span className="text-sm font-semibold">
                {cartCount}
              </span>
            </Link>

            {isLoggedIn ? (
              <>
                {/* My Orders */}
                <Link
                  to="/orders"
                  title="My Orders"
                  aria-label="My Orders"
                  className={iconStyle}
                >
                  <FaShoppingBag />
                </Link>

                {/* My Account Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAccount(!showAccount)}
                    aria-expanded={showAccount}
                    className="flex items-center gap-2 font-medium text-[#F6F3EA] transition-colors hover:text-[#C9A961]"
                  >
                    <FaUserCircle className="text-xl" />
                    <span>My Account</span>
                    <FaChevronDown className="text-xs" />
                  </button>

                  {showAccount && (
                    <div className="absolute right-0 top-full z-50 mt-3 w-64 rounded-xl border border-[#C9A961]/40 bg-[#F6F3EA] p-4 text-[#17201D] shadow-xl">

                      <h3 className="mb-3 border-b border-[#DDE3D6] pb-3 font-bold text-[#0F3D33]">
                        My Account Details
                      </h3>

                      <div className="space-y-3 text-sm">
                        <div>
                          <p className="text-xs text-[#4A5A54]">
                            Full Name
                          </p>
                          <p className="font-semibold">
                            {user?.name || "Not available"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-[#4A5A54]">
                            Email Address
                          </p>
                          <p className="break-all font-semibold">
                            {user?.email || "Not available"}
                          </p>
                        </div>

                        {user?.phone && (
                          <div>
                            <p className="text-xs text-[#4A5A54]">
                              Phone Number
                            </p>
                            <p className="font-semibold">
                              {user.phone}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* View Full Profile */}
                      <Link
                        to="/dashboard"
                        onClick={() => setShowAccount(false)}
                        className="mt-4 block rounded-lg bg-[#0F3D33] px-4 py-2 text-center font-semibold text-[#F6F3EA] transition hover:bg-[#0A2B24]"
                      >
                        View Full Profile
                      </Link>

                      {/* Logout Button */}
                      <button
                        type="button"
                        onClick={handleLogoutClick}
                        className="mt-2 w-full rounded-lg border border-[#C9A961] px-4 py-2 font-semibold text-[#0F3D33] transition hover:bg-[#DDE3D6]"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className={linkStyle}>
                  Login
                </Link>

                <Link to="/register" className={buttonStyle}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-md rounded-2xl bg-[#F6F3EA] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 text-center">
              <FaUserCircle className="mx-auto mb-3 text-4xl text-[#C9A961]" />

              <h2
                id="logout-title"
                className="text-xl font-bold text-[#0F3D33]"
              >
                Confirm Logout
              </h2>

              <p className="mt-2 text-sm text-[#4A5A54]">
                Are you sure you want to logout?
              </p>
            </div>

            {/* Modal Buttons */}
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="rounded-lg border border-[#0F3D33] px-6 py-2 font-semibold text-[#0F3D33] transition hover:bg-[#DDE3D6]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmLogout}
                className="rounded-lg bg-[#0F3D33] px-6 py-2 font-semibold text-white transition hover:bg-[#0A2B24]"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
