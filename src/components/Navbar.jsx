
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import toast from "react-hot-toast";

import { logout } from "../redux/slice/authSlice";
import logo from "../assets/eyesight-logo.png";

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cartItems = [] } = useSelector((state) => state.cart);
  const { wishlistItems = [] } = useSelector((state) => state.wishlist);
  const { user, isLoggedIn } = useSelector((state) => state.auth);

  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const wishlistCount = wishlistItems.length;

  const handleLogout = () => {
    dispatch(logout());
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  const linkStyle =
    "text-[#F6F3EA] hover:text-[#C9A961] transition-colors duration-200 font-medium";

  const buttonStyle =
    "bg-[#C9A961] text-[#0F3D33] hover:bg-[#D8BC78] px-5 py-2 rounded-full font-semibold transition-all duration-200";

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-[#0A2B24] px-3 py-2 text-center text-xs tracking-wider text-[#F6F3EA] md:text-sm">
        <span>
          EYE SIGHT | Premium Eyewear for Every Vision
        </span>
      </div>

      {/* Main Navbar */}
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

            <Link to="/eyeglasses" className={linkStyle}>
              Eyeglasses
            </Link>

            <Link to="/sunglasses" className={linkStyle}>
              Sunglasses
            </Link>

            <Link to="/wishlist" className={linkStyle}>
              Wishlist ({wishlistCount})
            </Link>

          </div>

          {/* Cart and Account */}
          <div className="flex flex-wrap items-center gap-3">

            {/* Cart */}
            <Link to="/cart" className={buttonStyle}>
              Cart ({cartCount})
            </Link>

            {isLoggedIn ? (
              <>
                {/* User Information */}
                <span className="font-medium text-[#F6F3EA]">
                  Hi, {user?.name}
                </span>

                <Link to="/dashboard" className={linkStyle}>
                  My Account
                </Link>

                <Link to="/orders" className={linkStyle}>
                  My Orders
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="font-semibold text-[#F6F3EA] transition-colors duration-200 hover:text-[#C9A961]"
                >
                  Logout
                </button>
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
    </>
  );
}

export default Navbar;
