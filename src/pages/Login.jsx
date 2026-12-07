
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";

import { login } from "../redux/slice/authSlice";
import { loginUser } from "../services/authService";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await loginUser(email.trim(), password);

      dispatch(login(user));

      alert("Login successful!");
      navigate("/");
    } catch (error) {
      setError(error.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-100 px-4 py-10">

      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">

        {/* Left Side */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-blue-800 to-blue-500 p-10 text-white md:flex">

          <Link to="/" className="text-3xl font-bold tracking-tight">
            Eye Sight<span className="text-blue-200">.</span>
          </Link>

          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[4px] text-blue-200">
              See the Difference
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              Style Meets
              <br />
              Clear Vision.
            </h1>

            <p className="mt-5 max-w-sm leading-7 text-blue-100">
              Discover premium eyewear designed for comfort, confidence and everyday style.
            </p>

            <div className="mt-8 text-7xl">
              👓
            </div>
          </div>

          <p className="text-sm text-blue-200">
            © {new Date().getFullYear()} Eye Sight. All rights reserved.
          </p>

        </div>

        {/* Right Side - Login Form */}
        <div className="flex items-center justify-center p-6 sm:p-10 md:p-12">

          <div className="w-full max-w-md">

            <Link
              to="/"
              className="text-2xl font-bold tracking-tight text-blue-600 md:hidden"
            >
              Eye Sight.
            </Link>

            <div className="mt-6 md:mt-0">

              <p className="text-sm font-semibold uppercase tracking-[3px] text-blue-600">
                Welcome Back
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                Login to Your Account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter your details to access your Eye Sight account.
              </p>

            </div>

            <form onSubmit={handleLogin} className="mt-8 space-y-5">

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 pr-20 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Logging in..." : "Login to Account"}
              </button>

            </form>

            <div className="mt-8 text-center">

              <p className="text-sm text-slate-500">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-bold text-blue-600 hover:text-blue-800"
                >
                  Create Account
                </Link>
              </p>

              <Link
                to="/"
                className="mt-5 inline-block text-sm font-medium text-slate-500 transition hover:text-blue-600"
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
