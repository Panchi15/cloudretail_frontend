// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";

import Navbar from "@/components/Layout/Navbar";
import Footer from "@/components/Layout/Footer";
import ProtectedRoute from "@/components/Layout/ProtectedRoute";

import HomePage from "@/pages/Misc/HomePage";
import NotFoundPage from "@/pages/Misc/NotFoundPage";

import LoginPage from "@/pages/Auth/LoginPage";
import RegisterPage from "@/pages/Auth/RegisterPage";

import ProductListPage from "@/pages/Products/ProductListPage";
import ProductDetailPage from "@/pages/Products/ProductDetailPage";

import CartPage from "@/pages/Cart/CartPage";
import CheckoutPage from "@/pages/Checkout/CheckoutPage";

import AdminDashboardPage from "@/pages/Admin/AdminDashboardPage";
import ManageProductsPage from "@/pages/Admin/ManageProductsPage";
import ManageInventoryPage from "@/pages/Admin/ManageInventoryPage";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col font-dm-sans">
            <Navbar />

            <main className="flex-1">
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route path="/products" element={<ProductListPage />} />
                <Route path="/products/:id" element={<ProductDetailPage />} />

                <Route path="/cart" element={<CartPage />} />

                {/* Authenticated route (any role) */}
                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute>
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />

                {/* ADMIN-only route */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute requiredRoles={["ADMIN"]}>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />

                {/* SELLER or ADMIN routes */}
                <Route
                  path="/admin/products"
                  element={
                    <ProtectedRoute requiredRoles={["SELLER", "ADMIN"]}>
                      <ManageProductsPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin/inventory"
                  element={
                    <ProtectedRoute requiredRoles={["SELLER", "ADMIN"]}>
                      <ManageInventoryPage />
                    </ProtectedRoute>
                  }
                />

                {/* 404 */}
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>

            <Footer />
          </div>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
