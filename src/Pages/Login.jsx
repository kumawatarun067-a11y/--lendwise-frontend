import React, { useState } from "react";

import { Link, useNavigate, useLocation, Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, isLoggedIn, loading: authLoading } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // HANDLE INPUT CHANGE
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  // HANDLE LOGIN
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // AUTH CONTEXT LOGIN
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      // REDIRECT TO PREVIOUS REQUESTED PAGE
      const redirectPath = location.state?.from?.pathname || "/dashboard";

      navigate(redirectPath, { replace: true });
    } catch (err) {
      console.error("Login Error:", err);

      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  // WAIT FOR AUTHENTICATION CHECK
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b1220] text-white">
        Checking login session...
      </div>
    );
  }

  // ALREADY LOGGED IN
  if (isLoggedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#0b1220] flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-[#111a30] rounded-2xl overflow-hidden border border-slate-700 shadow-2xl">
        {/* LEFT SECTION */}

        <div className="hidden md:flex flex-col justify-between p-10 bg-gradient-to-br from-[#17366d] to-[#111a30]">
          <div>
            <h1 className="text-3xl font-bold text-white">LendWise</h1>

            <p className="text-blue-200 text-sm mt-1">Smart Ledger</p>
          </div>

          <div>
            <div className="text-7xl mb-6">💰</div>

            <h2 className="text-3xl font-bold text-white leading-tight">
              Manage Your Money.
              <br />
              Track Every Deal.
            </h2>

            <p className="text-blue-200 mt-4 leading-7">
              Keep track of borrowed money, lent money and payments with one
              simple platform.
            </p>
          </div>

          <p className="text-xs text-blue-300">
            © 2026 LendWise. All rights reserved.
          </p>
        </div>

        {/* RIGHT LOGIN FORM */}

        <div className="p-7 sm:p-10 md:p-12">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white">Welcome Back!</h2>

            <p className="text-slate-400 mt-2">
              Login to continue to your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* EMAIL */}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                autoComplete="email"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
              />
            </div>

            {/* PASSWORD */}

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-medium text-slate-300">
                  Password
                </label>

                <button
                  type="button"
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  Forgot Password?
                </button>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 pr-16 text-white outline-none focus:border-blue-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3 text-sm text-blue-400"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* REMEMBER ME */}

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="accent-blue-600"
              />

              <label htmlFor="remember" className="text-sm text-slate-400">
                Remember me
              </label>
            </div>

            {/* ERROR MESSAGE */}

            {error && <p className="text-sm text-red-400">{error}</p>}

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition shadow-lg shadow-blue-900/30"
            >
              {loading ? "Logging in..." : "Login to Account →"}
            </button>

            {/* DIVIDER */}
            <div className="flex items-center gap-4 my-5">
              <div className="flex-1 border-t border-slate-700"></div>
              <span className="text-xs text-slate-500">OR CONTINUE WITH</span>
              <div className="flex-1 border-t border-slate-700"></div>
            </div>

            {/* GOOGLE LOGIN BUTTON */}
            <button
              type="button"
              onClick={() => {
                window.location.href =
                  "http://localhost:8080/oauth2/authorization/google";
              }}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-100 text-gray-800 font-semibold py-3 rounded-lg transition border border-gray-300"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="w-5 h-5"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.01 13.22l7.98 6.19C11.91 13.72 17.52 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.72 6C44.42 37.96 46.98 31.75 46.98 24.55z"
                />
                <path
                  fill="#FBBC05"
                  d="M9.99 28.59A14.4 14.4 0 0 1 9.2 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.58 10.78l7.41-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.72-6c-2.14 1.45-4.87 2.3-8.19 2.3-6.48 0-12.09-4.22-14.01-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              Continue with Google
            </button>
          </form>

          {/* REGISTER LINK */}

          <div className="text-center mt-7">
            <p className="text-sm text-slate-400">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-blue-400 font-semibold hover:text-blue-300"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
