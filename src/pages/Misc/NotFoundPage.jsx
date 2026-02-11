// src/pages/Misc/NotFoundPage.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";

function NotFoundPage() {
  const navigate = useNavigate();

  const handleBack = () => {
    // Try to go back in history, but if user came directly, just go home
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white rounded-3xl border border-gray-100 shadow-lg px-6 sm:px-8 py-8 text-center">
        <div className="flex flex-col items-center mb-4">
          <div className="relative mb-3">
            <div className="absolute inset-0 rounded-full bg-indigo-100 blur-md opacity-70" />
            <div className="relative h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center">
              <Icon icon="mdi:cloud-alert" className="h-7 w-7 text-white" />
            </div>
          </div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-indigo-500 mb-1">404 · Route not found</p>
          <h1 className="text-lg font-semibold text-gray-900">This endpoint doesn&apos;t exist on the frontend.</h1>
        </div>

        <p className="text-xs text-gray-500 mb-4">
          The URL you tried to access is not mapped to any React route. It may not be part of the CloudRetail demo or
          might be a typo.
        </p>

        <div className="flex flex-col sm:flex-row sm:justify-center gap-3 mb-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
          >
            <Icon icon="mdi:arrow-left" className="h-4 w-4" />
            Go back
          </button>
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Icon icon="mdi:home-outline" className="h-4 w-4" />
            Back to home
          </Link>
        </div>

        <div className="text-[11px] text-gray-400 space-y-1">
          <p className="flex items-center justify-center gap-1">
            <Icon icon="mdi:shopping-outline" className="h-3.5 w-3.5" />
            <span>
              Want to test the flow? Start at the{" "}
              <Link to="/products" className="text-indigo-600 hover:underline font-medium">
                Products
              </Link>{" "}
              page.
            </span>
          </p>
          <p className="flex items-center justify-center gap-1">
            <Icon icon="mdi:shield-crown-outline" className="h-3.5 w-3.5" />
            <span>
              Need analytics? Use the{" "}
              <Link to="/admin" className="text-indigo-600 hover:underline font-medium">
                Admin dashboard
              </Link>{" "}
              (requires ADMIN role).
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
