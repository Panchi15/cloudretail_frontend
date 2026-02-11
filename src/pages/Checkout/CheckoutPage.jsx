// src/pages/Checkout/CheckoutPage.jsx
import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import axiosClient from "@/api/axiosClient";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";

const formatPriceLKR = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

const CheckoutPage = () => {
  const { items, totalAmount, totalItems, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("");

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null); // stores OrderOut from backend

  const hasItems = items && items.length > 0;

  // Build a single shipping_address string (stored in the order)
  const shippingAddressString = useMemo(() => {
    const parts = [fullName, addressLine1, addressLine2, city, postalCode, country]
      .map((p) => (p || "").trim())
      .filter(Boolean);

    let joined = parts.join(", ");
    if (joined.length > 255) {
      joined = joined.slice(0, 252) + "...";
    }
    return joined;
  }, [fullName, addressLine1, addressLine2, city, postalCode, country]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError(null);

    // Guard against double-submit or resubmitting after success
    if (isPlacingOrder || orderSuccess) {
      return;
    }

    if (!hasItems) {
      setError("Your cart is empty. Add items before placing an order.");
      return;
    }

    // Basic validation for shipping fields
    if (!fullName || !addressLine1 || !city || !postalCode || !country) {
      setError("Please fill in all required shipping address fields.");
      return;
    }

    const itemsPayload = items.map(({ product, quantity }) => ({
      product_id: product.id,
      quantity,
    }));

    const payload = {
      shipping_address: shippingAddressString,
      items: itemsPayload,
    };

    try {
      setIsPlacingOrder(true);

      const res = await axiosClient.post("/api/order/create", payload);
      const order = res.data;

      setOrderSuccess(order || null);
      clearCart();
    } catch (err) {
      const rawDetail = err?.response?.data?.detail || err?.response?.data?.message || err?.message || null;

      let friendlyMessage = "Something went wrong while placing your order. Please try again.";

      if (typeof rawDetail === "string") {
        const lowerDetail = rawDetail.toLowerCase();

        if (lowerDetail.includes("inventory") || lowerDetail.includes("stock")) {
          friendlyMessage = "One or more items in your cart are no longer available in the requested quantity.";
        } else if (lowerDetail.includes("payment")) {
          friendlyMessage = "We couldn’t process the payment for this order. Please try again in a moment.";
        } else if (lowerDetail.includes("products not found")) {
          friendlyMessage =
            "Some items in your cart are no longer available. Please refresh the page and update your cart.";
        } else {
          // fallback to backend message if it's already customer-friendly
          friendlyMessage = rawDetail;
        }
      }

      setError(friendlyMessage);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleBackHome = () => {
    navigate("/");
  };

  const handleViewProducts = () => {
    navigate("/products");
  };

  // Success screen
  if (orderSuccess) {
    const itemsFromOrder = Array.isArray(orderSuccess.items) ? orderSuccess.items : [];

    return (
      <div className="bg-slate-50 min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-10">
        <div className="max-w-xl w-full bg-white rounded-2xl border border-gray-100 shadow-lg px-6 sm:px-8 py-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <Icon icon="mdi:check-bold" className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">Order confirmed</h1>
              <p className="text-xs text-gray-500">Thank you for your purchase. We&apos;ve received your order.</p>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Order ID</span>
              <span className="font-medium text-gray-900">#{orderSuccess.id ?? "—"}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-500">Status</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                <Icon icon="mdi:check-circle-outline" className="h-3.5 w-3.5" />
                {orderSuccess.status || "CONFIRMED"}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-500">Total</span>
              <span className="font-semibold text-gray-900">{formatPriceLKR(orderSuccess.total_amount ?? 0)}</span>
            </div>

            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-700 uppercase tracking-[0.16em] mb-1">Shipping address</p>
              <p className="text-xs text-gray-600 whitespace-pre-wrap">{orderSuccess.shipping_address || "—"}</p>
            </div>

            {itemsFromOrder.length > 0 && (
              <div className="pt-3 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-[0.16em] mb-2">Items</p>
                <ul className="space-y-1.5 text-xs text-gray-600">
                  {itemsFromOrder.map((item, idx) => {
                    const key = `${item.product_id ?? "unknown"}-${item.unit_price ?? idx}`;
                    const lineTotal = Number(item.unit_price ?? 0) * Number(item.quantity ?? 0);

                    return (
                      <li key={key} className="flex items-center justify-between">
                        <span>
                          Product #{item.product_id ?? "—"} · Qty {item.quantity ?? 0}
                        </span>
                        <span className="font-medium">{formatPriceLKR(lineTotal)}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <p className="mt-3 text-[11px] text-gray-400 leading-relaxed">
              You’ll receive an email with your order details shortly.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleBackHome}
              className="inline-flex flex-1 min-w-32.5 items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Icon icon="mdi:home-outline" className="h-4 w-4" />
              Back to home
            </button>
            <button
              type="button"
              onClick={handleViewProducts}
              className="inline-flex min-w-32.5 items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
            >
              <Icon icon="mdi:shopping-outline" className="h-4 w-4" />
              Continue shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Normal checkout screen
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-8rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <Icon icon="mdi:cart-arrow-right" className="h-6 w-6 text-indigo-600" />
              <span>Checkout</span>
            </h1>
            <p className="mt-1 text-sm text-gray-500">Enter your shipping details to complete your purchase.</p>
          </div>
        </div>

        {!hasItems && (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 px-6 py-10 text-center shadow-sm">
            <Icon icon="mdi:cart-off" className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <h2 className="text-sm font-semibold text-gray-900 mb-1">No items to checkout</h2>
            <p className="text-xs text-gray-500 max-w-md mx-auto mb-4">
              Your cart is empty. Add products from the catalogue and then come back to this page to place an order.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Icon icon="mdi:shopping-outline" className="h-4 w-4" />
              Browse products
            </Link>
          </div>
        )}

        {hasItems && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)] gap-8 items-start">
            {/* Checkout form */}
            <form
              onSubmit={handlePlaceOrder}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 flex flex-col gap-5"
            >
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 flex items-start gap-2">
                  <Icon icon="mdi:alert-circle-outline" className="h-4 w-4 mt-0.5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              {/* Shipping section */}
              <div>
                <h2 className="text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-semibold text-white">
                    1
                  </span>
                  Shipping address
                </h2>

                <div className="space-y-3 mt-2">
                  <div>
                    <label htmlFor="fullName" className="block text-xs font-medium text-gray-700 mb-1">
                      Full name *
                    </label>
                    <input
                      id="fullName"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Your full name"
                    />
                  </div>

                  <div>
                    <label htmlFor="addressLine1" className="block text-xs font-medium text-gray-700 mb-1">
                      Address line 1 *
                    </label>
                    <input
                      id="addressLine1"
                      type="text"
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      required
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="House number, street"
                    />
                  </div>

                  <div>
                    <label htmlFor="addressLine2" className="block text-xs font-medium text-gray-700 mb-1">
                      Address line 2 (optional)
                    </label>
                    <input
                      id="addressLine2"
                      type="text"
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Apartment, landmark"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="city" className="block text-xs font-medium text-gray-700 mb-1">
                        City *
                      </label>
                      <input
                        id="city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        required
                        className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <label htmlFor="postalCode" className="block text-xs font-medium text-gray-700 mb-1">
                        Postal code *
                      </label>
                      <input
                        id="postalCode"
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        required
                        className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Postal code"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="country" className="block text-xs font-medium text-gray-700 mb-1">
                      Country *
                    </label>
                    <input
                      id="country"
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      required
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Country"
                    />
                  </div>
                </div>
              </div>

              {/* Payment section */}
              <div className="pt-4 border-t border-gray-100">
                <h2 className="text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-semibold text-white">
                    2
                  </span>
                  Payment
                </h2>
                <p className="text-xs text-gray-500 mb-3">We currently accept cash payments on delivery.</p>

                <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-semibold text-white">
                    <Icon icon="mdi:cash" className="h-4 w-4" />
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-gray-900">Cash on delivery</span>
                    <span className="text-[11px] text-gray-500">You&apos;ll pay for your order when it arrives.</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={isPlacingOrder || !hasItems}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isPlacingOrder && (
                    <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  )}
                  <span>
                    {isPlacingOrder
                      ? "Placing order..."
                      : `Place order (${totalItems} item${totalItems !== 1 ? "s" : ""})`}
                  </span>
                </button>
              </div>
            </form>

            {/* Order summary */}
            <aside className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-1">
                <Icon icon="mdi:receipt-outline" className="h-5 w-5 text-indigo-600" />
                Order summary
              </h2>

              <ul className="divide-y divide-gray-100 max-h-64 overflow-y-auto pr-1">
                {items.map(({ product, quantity }) => {
                  const lineTotal = (Number(product.price) || 0) * Number(quantity || 0);
                  return (
                    <li key={product.id} className="py-2.5 flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-xs font-medium text-gray-900 line-clamp-1">{product.name}</p>
                        {product.category_name && (
                          <p className="text-[10px] uppercase tracking-[0.16em] text-gray-400">
                            {product.category_name}
                          </p>
                        )}
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          Qty {quantity} · Unit {formatPriceLKR(product.price)}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-gray-900">{formatPriceLKR(lineTotal)}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Items ({totalItems})</span>
                  <span className="font-medium text-gray-900">{formatPriceLKR(totalAmount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Shipping</span>
                  <span className="font-medium text-gray-900">{formatPriceLKR(0)}</span>
                </div>
                <div className="border-t border-dashed border-gray-200 pt-2 mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-600 uppercase tracking-[0.16em]">Total</span>
                  <span className="text-lg font-semibold text-gray-900">{formatPriceLKR(totalAmount)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
