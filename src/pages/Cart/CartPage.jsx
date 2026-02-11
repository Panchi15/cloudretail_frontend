// src/pages/Cart/CartPage.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useCart } from "@/contexts/CartContext";

const formatPriceLKR = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

const CartPage = () => {
  const { items, totalItems, totalAmount, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  const handleChangeQuantity = (productId, value) => {
    const qty = Math.max(1, Number(value) || 1);
    updateQuantity(productId, qty);
  };

  const handleAdjustQuantity = (productId, delta, currentQuantity) => {
    const next = Number(currentQuantity) + delta;
    if (next <= 0) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, next);
    }
  };

  const handleProceedToCheckout = () => {
    if (items.length === 0) return;
    navigate("/checkout");
  };

  const handleContinueShopping = () => {
    navigate("/products");
  };

  const hasItems = items && items.length > 0;

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-8rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <Icon icon="mdi:cart-outline" className="h-6 w-6 text-indigo-600" />
              <span>Shopping cart</span>
            </h1>
            <p className="mt-1 text-sm text-gray-500">Review your selected items before you complete your purchase.</p>
          </div>

          {hasItems && (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              <Icon icon="mdi:trash-can-outline" className="h-3.5 w-3.5" />
              Clear cart
            </button>
          )}
        </div>

        {/* Empty state */}
        {!hasItems && (
          <div className="bg-white rounded-2xl border border-dashed border-gray-300 px-6 py-10 text-center shadow-sm">
            <Icon icon="mdi:cart-off" className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <h2 className="text-sm font-semibold text-gray-900 mb-1">Your cart is empty</h2>
            <p className="text-xs text-gray-500 max-w-md mx-auto mb-4">
              Looks like you haven&apos;t added anything yet. Browse our products and add items to see them here.
            </p>
            <button
              type="button"
              onClick={handleContinueShopping}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Icon icon="mdi:shopping-outline" className="h-4 w-4" />
              Start shopping
            </button>
          </div>
        )}

        {/* Cart layout when items exist */}
        {hasItems && (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.9fr)] gap-8 items-start">
            {/* Items list */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
              <div className="px-4 sm:px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  {totalItems} item{totalItems !== 1 ? "s" : ""} in your cart
                </div>
              </div>

              <ul className="divide-y divide-gray-100">
                {items.map(({ product, quantity }) => {
                  const lineTotal = (Number(product.price) || 0) * quantity;

                  return (
                    <li key={product.id} className="px-4 sm:px-6 py-4 flex gap-4">
                      {/* Image */}
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                        {product.image_url ? (
                          <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex flex-col items-center justify-center text-gray-300">
                            <Icon icon="mdi:image-off-outline" className="h-7 w-7 mb-1" />
                            <span className="text-[10px] uppercase tracking-[0.16em]">No image</span>
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              to={`/products/${product.id}`}
                              className="text-sm font-semibold text-gray-900 hover:underline"
                            >
                              {product.name}
                            </Link>
                            {product.category_name && (
                              <p className="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-gray-400">
                                {product.category_name}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            className="text-gray-300 hover:text-red-500"
                            title="Remove from cart"
                          >
                            <Icon icon="mdi:close" className="h-4 w-4" />
                          </button>
                        </div>

                        {product.description && (
                          <p className="text-xs text-gray-500 line-clamp-2">{product.description}</p>
                        )}

                        <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                          {/* Quantity controls */}
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">Qty</span>
                            <div className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50">
                              <button
                                type="button"
                                onClick={() => handleAdjustQuantity(product.id, -1, quantity)}
                                className="px-3 py-1.5 text-gray-500 hover:text-gray-700"
                              >
                                <Icon icon="mdi:minus" className="h-4 w-4" />
                              </button>
                              <input
                                type="number"
                                min={1}
                                value={quantity}
                                onChange={(e) => handleChangeQuantity(product.id, e.target.value)}
                                className="w-12 text-center bg-transparent text-sm text-gray-900 focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleAdjustQuantity(product.id, 1, quantity)}
                                className="px-3 py-1.5 text-gray-500 hover:text-gray-700"
                              >
                                <Icon icon="mdi:plus" className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          {/* Price + line total */}
                          <div className="flex flex-col items-end">
                            <span className="text-xs text-gray-400">Unit: {formatPriceLKR(product.price)}</span>
                            <span className="text-sm font-semibold text-gray-900">{formatPriceLKR(lineTotal)}</span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Summary panel */}
            <aside className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4">
              <h2 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-1">
                <Icon icon="mdi:receipt-outline" className="h-5 w-5 text-indigo-600" />
                Order summary
              </h2>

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

              <button
                type="button"
                onClick={handleProceedToCheckout}
                disabled={!hasItems}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Icon icon="mdi:cart-arrow-right" className="h-4 w-4" />
                Proceed to checkout
              </button>

              <button
                type="button"
                onClick={handleContinueShopping}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                <Icon icon="mdi:arrow-left" className="h-4 w-4" />
                Continue shopping
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartPage;
