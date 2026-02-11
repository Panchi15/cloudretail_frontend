// src/components/Layout/Navbar.jsx
import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const role = user?.role;
  const isAdminOrSeller = role === "ADMIN" || role === "SELLER";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const linkBase = "px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150";
  const active = "text-indigo-600 border-b-2 border-indigo-600 rounded-none";
  const inactive = "text-gray-700 hover:text-indigo-600";

  const getLinkClasses = ({ isActive }) => `${linkBase} ${isActive ? active : inactive}`;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <Link to="/" className="flex items-center gap-2">
              <Icon icon="mdi:shopping-outline" className="h-7 w-7 text-indigo-600" />
              <span className="text-lg font-semibold text-gray-900">CloudRetail</span>
            </Link>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex flex-1 items-center justify-center">
            <div className="flex items-center gap-4">
              <NavLink to="/" end className={getLinkClasses}>
                Home
              </NavLink>
              <NavLink to="/products" className={getLinkClasses}>
                Shop
              </NavLink>
              {isAdminOrSeller && (
                <>
                  <NavLink to="/admin" className={getLinkClasses}>
                    Dashboard
                  </NavLink>
                  <NavLink to="/admin/products" className={getLinkClasses}>
                    Products
                  </NavLink>
                  <NavLink to="/admin/inventory" className={getLinkClasses}>
                    Inventory
                  </NavLink>
                </>
              )}
            </div>
          </div>

          {/* Right side: cart + auth */}
          <div className="hidden md:flex items-center gap-4">
            {/* Cart */}
            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="relative inline-flex items-center justify-center rounded-full border border-gray-200 p-2 hover:border-indigo-500 hover:text-indigo-600"
            >
              <Icon icon="mdi:cart-outline" className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] min-w-[16px] h-4 px-1">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Auth */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Icon icon="mdi:account-circle" className="h-6 w-6 text-gray-500" />
                  <div className="flex flex-col leading-tight">
                    <span className="font-medium">{user.full_name || user.email}</span>
                    <span className="text-[11px] text-gray-400 uppercase tracking-wide">{user.role}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  <Icon icon="mdi:logout" className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Sign up
                </button>
              </div>
            )}
          </div>

          {/* Mobile: cart + menu toggle */}
          <div className="flex md:hidden items-center gap-2">
            {/* Cart */}
            <button
              type="button"
              onClick={() => navigate("/cart")}
              className="relative inline-flex items-center justify-center rounded-full border border-gray-200 p-2 hover:border-indigo-500 hover:text-indigo-600"
            >
              <Icon icon="mdi:cart-outline" className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] min-w-[16px] h-4 px-1">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Burger */}
            <button
              type="button"
              onClick={() => setIsMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-md p-2 text-gray-700 hover:bg-gray-100"
            >
              <span className="sr-only">Open main menu</span>
              <Icon icon={isMobileOpen ? "mdi:close" : "mdi:menu"} className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {isMobileOpen && (
          <div className="md:hidden border-t border-gray-200 pb-3">
            <div className="flex flex-col gap-1 pt-3">
              <NavLink to="/" end className={getLinkClasses} onClick={() => setIsMobileOpen(false)}>
                Home
              </NavLink>
              <NavLink to="/products" className={getLinkClasses} onClick={() => setIsMobileOpen(false)}>
                Shop
              </NavLink>

              {isAdminOrSeller && (
                <>
                  <NavLink to="/admin" className={getLinkClasses} onClick={() => setIsMobileOpen(false)}>
                    Dashboard
                  </NavLink>
                  <NavLink to="/admin/products" className={getLinkClasses} onClick={() => setIsMobileOpen(false)}>
                    Products
                  </NavLink>
                  <NavLink to="/admin/inventory" className={getLinkClasses} onClick={() => setIsMobileOpen(false)}>
                    Inventory
                  </NavLink>
                </>
              )}

              <div className="mt-2 border-t border-gray-200 pt-2">
                {isAuthenticated && user ? (
                  <div className="flex flex-col gap-2 px-1">
                    <div className="flex items-center gap-2 px-2 py-1 text-sm text-gray-700">
                      <Icon icon="mdi:account-circle" className="h-6 w-6 text-gray-500" />
                      <div className="flex flex-col leading-tight">
                        <span className="font-medium">{user.full_name || user.email}</span>
                        <span className="text-[11px] text-gray-400 uppercase tracking-wide">{user.role}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileOpen(false);
                        handleLogout();
                      }}
                      className="inline-flex items-center justify-center gap-1 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 mx-1"
                    >
                      <Icon icon="mdi:logout" className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1 px-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileOpen(false);
                        navigate("/login");
                      }}
                      className="w-full text-left px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-md"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileOpen(false);
                        navigate("/register");
                      }}
                      className="w-full inline-flex items-center justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                      Sign up
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
