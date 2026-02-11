// src/pages/Auth/LoginPage.jsx
import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "@/contexts/AuthContext";

function LoginPage() {
  const { login, isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const user = await login(email, password);

      // Role-aware redirect
      if (from && from !== "/") {
        navigate(from, { replace: true });
      } else if (user.role === "ADMIN" || user.role === "SELLER") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      const backendMessage =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        "Login failed. Please try again.";
      setError(backendMessage);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Left: form */}
        <div className="px-8 py-10 flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <div className="relative">
              <div className="absolute inset-0 rounded-lg bg-indigo-100 blur-md opacity-70" />
              <Icon icon="mdi:cloud-outline" className="relative h-7 w-7 text-indigo-600" />
            </div>
            <div className="flex flex-col leading-tight">
              <h1 className="text-xl font-semibold text-gray-900">Welcome back</h1>
              <p className="text-xs text-gray-500">Sign in to continue shopping and managing your account.</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 flex items-start gap-2">
              <Icon icon="mdi:alert-circle-outline" className="h-4 w-4 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-medium text-gray-700 mb-1">
                Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Icon icon="mdi:email-outline" className="h-4 w-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-lg border border-gray-200 pl-9 pr-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Icon icon="mdi:lock-outline" className="h-4 w-4" />
                </span>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-lg border border-gray-200 pl-9 pr-10 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  <Icon icon={showPassword ? "mdi:eye-off-outline" : "mdi:eye-outline"} className="h-4 w-4" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isAuthLoading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isAuthLoading && (
                <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              )}
              <span>{isAuthLoading ? "Signing in..." : "Sign in"}</span>
            </button>
          </form>

          <p className="mt-6 text-xs text-gray-500">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="font-medium text-indigo-600 hover:underline">
              Register now
            </Link>
          </p>
        </div>

        {/* Right: marketing/info panel */}
        <div className="bg-linear-to-br from-indigo-600 via-indigo-500 to-sky-500 text-white px-8 py-10 flex flex-col justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] mb-3 text-indigo-100">Your account</p>
            <h2 className="text-xl font-semibold mb-3">Sign in to your CloudRetail profile.</h2>
            <p className="text-sm text-indigo-100 leading-relaxed">
              Access your orders, manage your details, and enjoy a smoother checkout experience every time you shop.
            </p>
          </div>

          <ul className="mt-6 space-y-2 text-xs text-indigo-50">
            <li className="flex items-start gap-2">
              <Icon icon="mdi:checkbox-marked-circle-outline" className="h-4 w-4 mt-px" />
              <span>Quick access to your past and current orders.</span>
            </li>
            <li className="flex items-start gap-2">
              <Icon icon="mdi:chart-box-outline" className="h-4 w-4 mt-px" />
              <span>Save time with a faster, personalised shopping experience.</span>
            </li>
            <li className="flex items-start gap-2">
              <Icon icon="mdi:account-group-outline" className="h-4 w-4 mt-px" />
              <span>Support for customer, seller and store admin accounts.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
