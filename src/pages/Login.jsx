
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";

import { login } from "../redux/slice/authSlice";

import {
  fetchCart,
  addToCart
} from "../redux/slice/cartSlice";

import {
  fetchWishlist,
  addToWishlist
} from "../redux/slice/wishlistSlice";

import { loginUser } from "../services/authService";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // Authenticate user using JSON Server
      const user = await loginUser(email.trim(), password);

      // Never store the password in Redux or localStorage
      const { password: removedPassword, ...safeUser } = user;

      // Save logged-in user
      dispatch(login(safeUser));

      // Restore this user's existing cart and wishlist
      await Promise.all([
        dispatch(fetchCart(safeUser.id)).unwrap(),
        dispatch(fetchWishlist(safeUser.id)).unwrap()
      ]);

      // Get the page the user originally wanted to visit
      const from = location.state?.from;

      let redirectTo = "/";

      if (typeof from === "string") {
        redirectTo = from;
      } else if (from?.pathname) {
        redirectTo =
          from.pathname +
          (from.search || "") +
          (from.hash || "");
      }

      // Process any action attempted before login
      const pendingAction = location.state?.pendingAction;

      if (pendingAction?.product) {
        if (pendingAction.type === "cart") {
          const quantity = Math.max(
            1,
            Number(pendingAction.quantity) || 1
          );

          await dispatch(
            addToCart({
              userId: safeUser.id,
              product: pendingAction.product,
              quantity
            })
          ).unwrap();

          toast.success("Product added to your cart!");
        } else if (pendingAction.type === "wishlist") {
          await dispatch(
            addToWishlist({
              userId: safeUser.id,
              product: pendingAction.product
            })
          ).unwrap();

          toast.success("Product added to your wishlist!");
        } else {
          toast.success("Login successful!");
        }
      } else {
        toast.success("Login successful!");
      }

      // Navigate to the original page
      navigate(redirectTo, { replace: true });

    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F3EA] px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">

        {/* Left Side */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#0A2B24] to-[#0F3D33] p-10 text-white md:flex">
          <Link to="/" className="text-3xl font-bold tracking-tight">
            Eye Sight<span className="text-[#C9A961]">.</span>
          </Link>

          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[4px] text-[#C9A961]">
              See the Difference
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              Style Meets
              <br />
              Clear Vision.
            </h1>

            <p className="mt-5 max-w-sm leading-7 text-[#DDE3D6]">
              Discover premium eyewear designed for comfort, confidence and everyday style.
            </p>

            <div className="mt-8 text-7xl">
              🕶️
            </div>
          </div>

          <p className="text-sm text-[#DDE3D6]">
            © {new Date().getFullYear()} Eye Sight. All rights reserved.
          </p>
        </div>

        {/* Right Side - Login Form */}
        <div className="flex items-center justify-center p-6 sm:p-10 md:p-12">
          <div className="w-full max-w-md">

            <Link
              to="/"
              className="text-2xl font-bold tracking-tight text-[#0F3D33] md:hidden"
            >
              Eye Sight<span className="text-[#C9A961]">.</span>
            </Link>

            <div className="mt-6 md:mt-0">
              <p className="text-sm font-semibold uppercase tracking-[3px] text-[#C9A961]">
                Welcome Back
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#0F3D33]">
                Login to Your Account
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#4A5A54]">
                Enter your details to access your Eye Sight account.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0F3D33]">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-[#DDE3D6] bg-[#F6F3EA]/40 px-4 py-3.5 text-[#17201D] outline-none transition placeholder:text-[#4A5A54] focus:border-[#C9A961] focus:bg-white focus:ring-4 focus:ring-[#C9A961]/20"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0F3D33]">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-[#DDE3D6] bg-[#F6F3EA]/40 px-4 py-3.5 pr-20 text-[#17201D] outline-none transition placeholder:text-[#4A5A54] focus:border-[#C9A961] focus:bg-white focus:ring-4 focus:ring-[#C9A961]/20"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#0F3D33] hover:text-[#C9A961]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0F3D33] py-3.5 font-semibold text-white shadow-md transition hover:bg-[#0A2B24] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login to Account"}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-[#4A5A54]">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-bold text-[#0F3D33] hover:text-[#C9A961]"
                >
                  Create Account
                </Link>
              </p>

              <Link
                to="/"
                className="mt-5 inline-block text-sm font-medium text-[#4A5A54] transition hover:text-[#C9A961]"
              >
                ← Back to Home
              </Link>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;
