
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { registerUser } from "../services/authService";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  // Name Validation
  const nameRegex = /^[A-Za-z]+(?:[ '\-][A-Za-z]+)*$/;

  const isNameValid =
    name.trim().length >= 2 && nameRegex.test(name.trim());

  // Email Validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const isEmailValid = emailRegex.test(email.trim());

  // Password Validation Rules
  const passwordRules = [
    {
      label: "At least 8 characters",
      test: password.length >= 8,
    },
    {
      label: "One uppercase letter (A-Z)",
      test: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter (a-z)",
      test: /[a-z]/.test(password),
    },
    {
      label: "One number (0-9)",
      test: /[0-9]/.test(password),
    },
    {
      label: "One special character (@#$%&*! etc.)",
      test: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const isPasswordValid = passwordRules.every(
    (rule) => rule.test
  );

  // Confirm Password Validation
  const isConfirmPasswordValid =
    password.length > 0 && password === confirmPassword;

  // Register Function
  const handleRegister = async (e) => {
    e.preventDefault();

    if (!isNameValid) {
      toast.error("Please enter a valid full name.");
      return;
    }

    if (!isEmailValid) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!isPasswordValid) {
      toast.error("Please meet all password requirements.");
      return;
    }

    if (!isConfirmPasswordValid) {
      toast.error("Passwords do not match!");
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
              🕶️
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
                  maxLength={50}
                  autoComplete="name"
                  className={`w-full rounded-xl border ${
                    name.length === 0
                      ? "border-[#DDE3D6]"
                      : isNameValid
                      ? "border-green-600"
                      : "border-red-500"
                  } bg-[#F6F3EA]/40 px-4 py-3.5 text-[#17201D] outline-none transition placeholder:text-[#4A5A54] focus:border-[#C9A961] focus:bg-white focus:ring-4 focus:ring-[#C9A961]/20`}
                />

                {name.length > 0 && (
                  <p
                    className={`mt-2 text-xs font-semibold ${
                      isNameValid
                        ? "text-green-700"
                        : "text-red-600"
                    }`}
                  >
                    {isNameValid
                      ? "✓ Valid full name"
                      : "✕ Enter at least 2 characters using letters and spaces only."}
                  </p>
                )}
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
                  className={`w-full rounded-xl border ${
                    email.length === 0
                      ? "border-[#DDE3D6]"
                      : isEmailValid
                      ? "border-green-600"
                      : "border-red-500"
                  } bg-[#F6F3EA]/40 px-4 py-3.5 text-[#17201D] outline-none transition placeholder:text-[#4A5A54] focus:border-[#C9A961] focus:bg-white focus:ring-4 focus:ring-[#C9A961]/20`}
                />

                {email.length > 0 && (
                  <p
                    className={`mt-2 text-xs font-semibold ${
                      isEmailValid
                        ? "text-green-700"
                        : "text-red-600"
                    }`}
                  >
                    {isEmailValid
                      ? "✓ Valid email address"
                      : "✕ Please enter a valid email address."}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0F3D33]">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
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

                {/* Live Password Checklist */}
                {password.length > 0 && (
                  <div className="mt-3 space-y-2 rounded-xl bg-[#F6F3EA] p-3">

                    <p className="mb-2 text-xs font-bold text-[#0F3D33]">
                      Password Requirements
                    </p>

                    {passwordRules.map((rule, index) => (
                      <p
                        key={index}
                        className={`flex items-center gap-2 text-xs font-medium ${
                          rule.test
                            ? "text-green-700"
                            : "text-red-600"
                        }`}
                      >
                        <span>
                          {rule.test ? "✓" : "✕"}
                        </span>

                        {rule.label}
                      </p>
                    ))}

                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#0F3D33]">
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    className={`w-full rounded-xl border ${
                      confirmPassword.length === 0
                        ? "border-[#DDE3D6]"
                        : isConfirmPasswordValid
                        ? "border-green-600"
                        : "border-red-500"
                    } bg-[#F6F3EA]/40 px-4 py-3.5 pr-20 text-[#17201D] outline-none transition placeholder:text-[#4A5A54] focus:border-[#C9A961] focus:bg-white focus:ring-4 focus:ring-[#C9A961]/20`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#0F3D33] hover:text-[#C9A961]"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {confirmPassword.length > 0 && (
                  <p
                    className={`mt-2 text-xs font-semibold ${
                      isConfirmPasswordValid
                        ? "text-green-700"
                        : "text-red-600"
                    }`}
                  >
                    {isConfirmPasswordValid
                      ? "✓ Passwords match"
                      : "✕ Passwords do not match"}
                  </p>
                )}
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
