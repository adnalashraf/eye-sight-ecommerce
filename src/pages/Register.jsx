
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { registerUser } from "../services/authService";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must contain at least 6 characters.");
      return;
    }

    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      toast.success("Registration successful!");

      navigate("/login");
    } catch (error) {
      toast.error(
        error.message || "Registration failed. Please try again."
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
              Discover Your Style
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              A Clearer
              <br />
              View of Style.
            </h1>

            <p className="mt-5 max-w-sm leading-7 text-[#DDE3D6]">
              Join Eye Sight and explore premium eyewear designed to make every moment look better.
            </p>

            <div className="mt-8 text-7xl">
              👓
            </div>
          </div>

          <p className="text-sm text-[#DDE3D6]">
            © {new Date().getFullYear()} Eye Sight. All rights reserved.
          </p>

        </div>

        {/* Right Side - Registration Form */}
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
                Join Eye Sight
              </p>

              <h2 className="mt-3 text-3xl font-bold text-[#0F3D33]">
                Create Your Account
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#4A5A54]">
                Register today and discover your perfect eyewear style.
              </p>

            </div>

            <form onSubmit={handleRegister} className="mt-8 space-y-5">

              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0F3D33]">
                  Full Name
                </label>

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={50}
                  autoComplete="name"
                  className="w-full rounded-xl border border-[#DDE3D6] bg-[#F6F3EA]/40 px-4 py-3.5 text-[#17201D] outline-none transition placeholder:text-[#4A5A54] focus:border-[#C9A961] focus:bg-white focus:ring-4 focus:ring-[#C9A961]/20"
                />
              </div>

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
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="new-password"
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

                <p className="mt-2 text-xs text-[#4A5A54]">
                  Password must contain at least 6 characters.
                </p>
              </div>

              {/* Register Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0F3D33] py-3.5 font-semibold text-white shadow-md transition hover:bg-[#0A2B24] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>

            </form>

            <div className="mt-8 text-center">

              <p className="text-sm text-[#4A5A54]">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-[#0F3D33] hover:text-[#C9A961]"
                >
                  Login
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

export default Register;
