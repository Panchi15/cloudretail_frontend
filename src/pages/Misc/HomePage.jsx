import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import axiosClient from "@/api/axiosClient";

const formatPriceLKR = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

function HomePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { totalItems, totalAmount, addToCart } = useCart();

  const [products, setProducts] = useState([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState(null);

  const role = user?.role;
  const isAdminOrSeller = role === "ADMIN" || role === "SELLER";

  // Load products for hero + featured grid
  useEffect(() => {
    const loadProducts = async () => {
      setIsLoadingProducts(true);
      setProductsError(null);
      try {
        const res = await axiosClient.get("/api/products/list");
        setProducts(res.data || []);
      } catch (err) {
        const msg =
          err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Failed to load products.";
        setProductsError(msg);
      } finally {
        setIsLoadingProducts(false);
      }
    };

    loadProducts();
  }, []);

  const handleShopAll = () => {
    navigate("/products");
  };

  const handleSecondaryCTA = () => {
    if (isAdminOrSeller) {
      navigate("/admin");
    } else {
      navigate("/login");
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  const featuredProduct = products.length > 0 ? products[0] : null;
  const featuredGrid = products.slice(0, 4);

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-8rem)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* HERO – store front */}
        <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)] gap-10 items-stretch">
          {/* Left side: text + CTAs + mini cart */}
          <div className="flex flex-col justify-center gap-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-100 px-3 py-1 text-[11px] font-medium text-emerald-700 tracking-[0.18em] uppercase">
              <Icon icon="mdi:storefront-outline" className="h-3.5 w-3.5" />
              <span>CloudRetail Store</span>
            </div>

            <div>
              <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900 tracking-tight">
                Shop modern tech & lifestyle picks in <span className="text-indigo-600">one place</span>.
              </h1>
              <p className="mt-3 text-sm text-gray-600 max-w-xl">
                Browse curated products, add your favourites to the cart, and check out in a few simple steps.
              </p>
              {isAuthenticated && user && (
                <p className="mt-1 text-xs text-gray-500">
                  Hi <span className="font-medium text-gray-800">{user.full_name || user.email}</span>
                  {" · "}
                  <span className="inline-flex items-center rounded-full bg-gray-900/5 px-2 py-px text-[11px] uppercase tracking-[0.16em]">
                    {user.role}
                  </span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleShopAll}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <Icon icon="mdi:shopping-outline" className="h-4 w-4" />
                Shop all products
              </button>

              <button
                type="button"
                onClick={handleSecondaryCTA}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50"
              >
                <Icon icon={isAdminOrSeller ? "mdi:shield-crown-outline" : "mdi:login"} className="h-4 w-4" />
                {isAdminOrSeller ? "Go to dashboard" : "Sign in"}
              </button>
            </div>

            {/* Mini cart summary */}
            <div className="mt-2 inline-flex items-center gap-3 rounded-2xl border border-dashed border-gray-300 bg-white/80 px-4 py-3 text-xs text-gray-600 shadow-sm backdrop-blur">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-indigo-50 flex items-center justify-center">
                  <Icon icon="mdi:cart-outline" className="h-4 w-4 text-indigo-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">
                    {totalItems > 0 ? `${totalItems} item${totalItems !== 1 ? "s" : ""} in cart` : "Your cart is empty"}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {totalItems > 0
                      ? `Estimated total: ${formatPriceLKR(totalAmount)}`
                      : "Start by adding at least one product."}
                  </p>
                </div>
              </div>
              <Link
                to="/cart"
                className="ml-auto inline-flex items-center gap-1 rounded-full border border-gray-200 px-3 py-1.5 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
              >
                View cart
                <Icon icon="mdi:arrow-right" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Right side: featured product card / loading skeleton */}
          <div className="relative">
            <div className="absolute -inset-x-6 -top-6 h-40 bg-linear-to-br from-indigo-100 via-sky-100 to-transparent blur-3xl opacity-70 pointer-events-none" />
            <div className="relative bg-white rounded-3xl border border-gray-100 shadow-xl p-6 flex flex-col h-full">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-[0.16em]">
                  Today&apos;s highlight
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                  <Icon icon="mdi:star-outline" className="h-3.5 w-3.5 text-amber-500" />
                  Featured pick
                </span>
              </div>

              {productsError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700 flex items-start gap-2">
                  <Icon icon="mdi:alert-circle-outline" className="h-4 w-4 mt-0.5" />
                  <p>{productsError}</p>
                </div>
              )}

              {isLoadingProducts ? (
                <div className="flex-1 flex flex-col justify-center items-center gap-3 animate-pulse">
                  <div className="h-32 w-full rounded-2xl bg-slate-100" />
                  <div className="h-4 w-2/3 rounded-full bg-slate-100" />
                  <div className="h-3 w-1/2 rounded-full bg-slate-100" />
                  <div className="h-8 w-full rounded-full bg-slate-100 mt-4" />
                </div>
              ) : !featuredProduct ? (
                <div className="flex-1 flex flex-col justify-center items-center text-xs text-gray-500">
                  <Icon icon="mdi:tag-off-outline" className="h-8 w-8 text-gray-300 mb-2" />
                  <p>No products are available at the moment. Please check back soon.</p>
                </div>
              ) : (
                <>
                  <div className="flex flex-col lg:flex-col gap-4 flex-1">
                    <div className="relative w-full overflow-hidden rounded-2xl border border-gray-100 bg-slate-50">
                      {featuredProduct.image_url ? (
                        <img
                          src={featuredProduct.image_url}
                          alt={featuredProduct.name}
                          className="h-40 w-full object-cover"
                        />
                      ) : (
                        <div className="h-40 w-full flex items-center justify-center">
                          <Icon icon="mdi:image-outline" className="h-10 w-10 text-gray-300" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3 inline-flex items-center rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-gray-700 shadow-sm">
                        <Icon icon="mdi:fire" className="h-3.5 w-3.5 text-amber-500 mr-1" />
                        Best seller
                      </div>
                      {featuredProduct.category_name && (
                        <div className="absolute bottom-3 left-3 inline-flex items-center rounded-full bg-gray-900/80 px-2 py-0.5 text-[10px] font-medium text-white">
                          {featuredProduct.category_name}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{featuredProduct.name}</h3>
                      <p className="text-xs text-gray-500 line-clamp-3">
                        {featuredProduct.description || "No description provided."}
                      </p>
                      <p className="text-lg font-semibold text-gray-900 mt-1">
                        {formatPriceLKR(featuredProduct.price)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(featuredProduct)}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <Icon icon="mdi:cart-plus" className="h-4 w-4" />
                      Add to cart
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${featuredProduct.id}`)}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-800 hover:bg-gray-50"
                    >
                      <Icon icon="mdi:eye-outline" className="h-4 w-4" />
                      View details
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        {/* FEATURED PRODUCTS GRID */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-gray-900">Featured picks</h2>
              <p className="text-xs text-gray-500">A quick glimpse of what&apos;s available in the catalogue.</p>
            </div>
            <button
              type="button"
              onClick={handleShopAll}
              className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
            >
              View all products
              <Icon icon="mdi:arrow-right" className="h-3.5 w-3.5" />
            </button>
          </div>

          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm animate-pulse">
                  <div className="h-28 rounded-xl bg-slate-100 mb-3" />
                  <div className="h-4 rounded-full bg-slate-100 mb-2" />
                  <div className="h-3 rounded-full bg-slate-100 mb-3 w-3/4" />
                  <div className="h-8 rounded-full bg-slate-100" />
                </div>
              ))}
            </div>
          ) : featuredGrid.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-4 py-6 text-xs text-gray-500">
              No products found at the moment. Please check back later.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredGrid.map((product) => (
                <div
                  key={product.id}
                  className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm flex flex-col"
                >
                  <div className="relative w-full overflow-hidden rounded-xl bg-slate-50 border border-gray-100">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} className="h-28 w-full object-cover" />
                    ) : (
                      <div className="h-28 w-full flex items-center justify-center">
                        <Icon icon="mdi:image-outline" className="h-8 w-8 text-gray-300" />
                      </div>
                    )}
                    {product.category_name && (
                      <div className="absolute top-2 left-2 inline-flex items-center rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-gray-700 shadow-sm">
                        {product.category_name}
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex-1 flex flex-col gap-2">
                    <h3 className="text-xs font-semibold text-gray-900 line-clamp-2">{product.name}</h3>
                    <p className="text-[11px] text-gray-500 line-clamp-2">
                      {product.description || "No description provided."}
                    </p>
                    <p className="text-sm font-semibold text-gray-900">{formatPriceLKR(product.price)}</p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                    >
                      <Icon icon="mdi:cart-plus" className="h-3.5 w-3.5" />
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${product.id}`)}
                      className="inline-flex items-center justify-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-800 hover:bg-gray-50"
                    >
                      <Icon icon="mdi:eye-outline" className="h-3.5 w-3.5" />
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* SMALL SIGN-IN NUDGE FOR GUESTS */}
        {!isAuthenticated && (
          <section className="rounded-2xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 flex flex-wrap items-center gap-2 text-[11px] text-indigo-900">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full bg-white flex items-center justify-center">
                <Icon icon="mdi:account-outline" className="h-3.5 w-3.5 text-indigo-600" />
              </div>
              <p>Sign in to view your order history and enjoy a faster checkout next time.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="ml-auto inline-flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
            >
              <Icon icon="mdi:login" className="h-3.5 w-3.5" />
              Sign in
            </button>
          </section>
        )}
      </div>
    </div>
  );
}

export default HomePage;
