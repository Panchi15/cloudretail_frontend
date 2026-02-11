// src/pages/Products/ProductDetailPage.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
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

function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadProduct = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await axiosClient.get(`/api/products/${id}`);
        if (!isMounted) return;
        setProduct(res.data);
      } catch (err) {
        if (!isMounted) return;
        const status = err?.response?.status;
        const msg =
          status === 404
            ? "This product could not be found."
            : err?.response?.data?.detail || err?.response?.data?.message || "Failed to load product.";
        setError(msg);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (id) {
      loadProduct();
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleAddToCart = () => {
    const qty = Number(quantity) || 1;
    addToCart(product, qty);
  };

  const handleBuyNow = () => {
    const qty = Number(quantity) || 1;
    addToCart(product, qty);
    navigate("/cart");
  };

  const changeQuantity = (delta) => {
    setQuantity((prev) => {
      const next = Number(prev) + delta;
      if (Number.isNaN(next) || next <= 1) return 1;
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-slate-50 flex items-center justify-center px-4 py-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
          <p className="text-sm text-gray-600">Loading product&hellip;</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-slate-50 flex items-center justify-center px-4 py-8">
        <div className="max-w-md w-full bg-white rounded-2xl border border-red-100 shadow-sm px-6 py-7">
          <div className="flex items-start gap-3">
            <Icon icon="mdi:alert-octagon-outline" className="h-6 w-6 text-red-500 mt-0.5" />
            <div>
              <h1 className="text-sm font-semibold text-gray-900 mb-1">Product unavailable</h1>
              <p className="text-xs text-gray-600 mb-3">{error}</p>
              <div className="flex items-center gap-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Icon icon="mdi:arrow-left" className="h-3.5 w-3.5" />
                  Back to products
                </Link>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="inline-flex items-center gap-1 rounded-full border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Icon icon="mdi:history" className="h-3.5 w-3.5" />
                  Go back
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-8rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <nav className="flex items-center gap-1 text-xs text-gray-400">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-gray-600">
              <Icon icon="mdi:home-outline" className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <Link to="/products" className="hover:text-gray-600">
              Products
            </Link>
            <span>/</span>
            <span className="text-gray-500 line-clamp-1 max-w-50 sm:max-w-none">{product.name}</span>
          </nav>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-8 items-start">
          {/* Image side */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col gap-4">
            <div className="relative rounded-xl overflow-hidden bg-slate-100 aspect-4/3">
              {product.image_url ? (
                <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center text-gray-300">
                  <Icon icon="mdi:image-off-outline" className="h-12 w-12 mb-2" />
                  <span className="text-[11px] uppercase tracking-[0.16em]">No product image</span>
                </div>
              )}
            </div>

            {product.description && (
              <div className="hidden md:block">
                <h2 className="text-xs font-semibold text-gray-700 uppercase tracking-[0.14em] mb-1">
                  Product description
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
              </div>
            )}
          </div>

          {/* Details side */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-5">
            <div>
              {product.category_name && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-700 mb-2">
                  <Icon icon="mdi:tag-outline" className="h-3.5 w-3.5" />
                  {product.category_name}
                </span>
              )}
              <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">{product.name}</h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-xs uppercase text-gray-400 tracking-[0.18em]">Price</span>
                <span className="text-2xl font-semibold text-gray-900">{formatPriceLKR(product.price)}</span>
              </div>
            </div>

            {product.description && (
              <div className="md:hidden">
                <h2 className="text-xs font-semibold text-gray-700 uppercase tracking-[0.14em] mb-1">
                  Product description
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Quantity & actions */}
            <div className="border-t border-gray-100 pt-4 mt-2 flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-gray-700">Quantity</span>
                <div className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50">
                  <button
                    type="button"
                    onClick={() => changeQuantity(-1)}
                    className="px-3 py-1.5 text-gray-500 hover:text-gray-700"
                  >
                    <Icon icon="mdi:minus" className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="w-12 text-center bg-transparent text-sm text-gray-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => changeQuantity(1)}
                    className="px-3 py-1.5 text-gray-500 hover:text-gray-700"
                  >
                    <Icon icon="mdi:plus" className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex flex-1 min-w-32.5 items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                >
                  <Icon icon="mdi:cart-arrow-right" className="h-4 w-4" />
                  Buy now
                </button>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="inline-flex min-w-32.5 items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
                >
                  <Icon icon="mdi:cart-plus" className="h-4 w-4" />
                  Add to cart
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailPage;
