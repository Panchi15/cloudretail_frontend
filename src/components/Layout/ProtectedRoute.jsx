// src/components/Layout/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function ProtectedRoute({ children, requiredRoles }) {
  const { isAuthenticated, user, isAuthLoading } = useAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          <div className="text-sm text-gray-600">Checking your session&hellip;</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname || "/" }} />;
  }

  if (requiredRoles && Array.isArray(requiredRoles) && user) {
    const userRole = user.role;
    const isAllowed = requiredRoles.includes(userRole);

    if (!isAllowed) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}
