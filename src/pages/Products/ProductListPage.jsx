// src/pages/Products/ProductListPage.jsx
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import axiosClient from "@/api/axiosClient";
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

function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await axiosClient.get("/api/products/list");
        if (!isMounted) return;
        setProducts(res.data || []);
      } catch (err) {
        if (!isMounted) return;
        const msg = err?.response?.data?.detail || err?.response?.data?.message || "Failed to load products.";
        setError(msg);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  const handleCardClick = (id) => {
    navigate(`/products/${id}`);
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-8rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <Icon icon="mdi:shopping-outline" className="h-6 w-6 text-indigo-600" />
              <span>Products</span>
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Browse our latest products and find something you&apos;ll love.
            </p>
          </div>
        </div>

        {/* Loading / error / empty states */}
        {isLoading && (
          <div className="flex justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <div className="h-9 w-9 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
              <p className="text-sm text-gray-600">Loading products&hellip;</p>
            </div>
          </div>
        )}

        {!isLoading && error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-start gap-2">
            <Icon icon="mdi:alert-circle-outline" className="h-5 w-5 mt-0.5" />
            <div>
              <p>{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-red-800 hover:underline"
              >
                <Icon icon="mdi:refresh" className="h-3 w-3" />
                Retry
              </button>
            </div>
          </div>
        )}

        {!isLoading && !error && products.length === 0 && (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
            <Icon icon="mdi:package-variant-remove" className="h-10 w-10 mx-auto mb-3 text-gray-300" />
            <h2 className="text-sm font-medium text-gray-800 mb-1">No products available</h2>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              There are no products available right now. Please check back soon.
            </p>
          </div>
        )}

        {!isLoading && !error && products.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product.id}
                className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => handleCardClick(product.id)}
                  className="relative aspect-4/3 w-full overflow-hidden bg-slate-100"
                >
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-gray-300">
                      <Icon icon="mdi:image-off-outline" className="h-10 w-10 mb-2" />
                      <span className="text-[11px] uppercase tracking-[0.16em]">No image</span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="px-3 py-2 flex items-center justify-between text-[11px] text-white">
                      <span className="inline-flex items-center gap-1">
                        <Icon icon="mdi:tag-outline" className="h-3 w-3 text-indigo-100" />
                        {product.category_name || "Uncategorised"}
                      </span>
                      <span>{formatPriceLKR(product.price)}</span>
                    </div>
                  </div>
                </button>

                <div className="flex-1 flex flex-col px-4 py-3">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h2 className="text-sm font-semibold text-gray-900 line-clamp-2">{product.name}</h2>
                    {product.category_name && (
                      <span className="rounded-full bg-indigo-50 text-[10px] font-medium text-indigo-700 px-2 py-0.75 uppercase tracking-[0.16em] shrink-0">
                        {product.category_name}
                      </span>
                    )}
                  </div>

                  {product.description && (
                    <p className="text-xs text-gray-500 line-clamp-3 mb-3">{product.description}</p>
                  )}

                  <div className="mt-auto flex items-center justify-between pt-2 border-t border-gray-100">
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-gray-900">{formatPriceLKR(product.price)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/products/${product.id}`}
                        className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        <Icon icon="mdi:eye-outline" className="h-3.5 w-3.5" />
                        Details
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Icon icon="mdi:cart-plus" className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductListPage;
