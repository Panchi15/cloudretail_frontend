// src/pages/Admin/ManageProductsPage.jsx
import React, { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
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

function ManageProductsPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formValues, setFormValues] = useState({
    name: "",
    description: "",
    price: "",
    image_url: "",
    category_id: "",
    is_active: true,
  });

  const loadProducts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get("/api/products/list");
      setProducts(res.data || []);
    } catch (err) {
      const msg =
        err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Failed to load products.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormValues({
      name: "",
      description: "",
      price: "",
      image_url: "",
      category_id: "",
      is_active: true,
    });
    setIsCreateModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormValues({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      image_url: product.image_url || "",
      category_id: String(product.category_id ?? ""),
      is_active: !!product.is_active,
    });
    setIsEditModalOpen(true);
  };

  const closeModals = () => {
    setIsEditModalOpen(false);
    setIsCreateModalOpen(false);
    setEditingProduct(null);
  };

  const handleChange = (field, value) => {
    setFormValues((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();

    const payload = {
      name: formValues.name.trim(),
      description: formValues.description.trim() || null,
      price: Number(formValues.price),
      image_url: formValues.image_url.trim() || null,
      category_id: Number(formValues.category_id),
    };

    if (!payload.name || !payload.price || !payload.category_id) {
      alert("Name, price and category are required.");
      return;
    }

    try {
      await axiosClient.post("/api/products/create", payload);
      await loadProducts();
      closeModals();
    } catch (err) {
      const msg =
        err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Failed to create product.";
      alert(msg);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;

    const payload = {
      name: formValues.name.trim(),
      description: formValues.description.trim(),
      price: formValues.price !== "" ? Number(formValues.price) : undefined,
      image_url: formValues.image_url.trim(),
      category_id: formValues.category_id !== "" ? Number(formValues.category_id) : undefined,
      is_active: formValues.is_active,
    };

    Object.keys(payload).forEach((key) => {
      if (payload[key] === "" || payload[key] === undefined || payload[key] === null) {
        delete payload[key];
      }
    });

    try {
      await axiosClient.put(`/api/products/${editingProduct.id}/update`, payload);
      await loadProducts();
      closeModals();
    } catch (err) {
      const msg =
        err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Failed to update product.";
      alert(msg);
    }
  };

  const toggleActive = async (product) => {
    try {
      await axiosClient.put(`/api/products/${product.id}/update`, {
        is_active: !product.is_active,
      });
      await loadProducts();
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update product status.";
      alert(msg);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-indigo-500 mb-1">Catalogue</p>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Manage products</h1>
            <p className="text-xs text-gray-500 max-w-md">
              Add, edit and control the products that appear in your store.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadProducts}
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              <Icon
                icon={isLoading ? "mdi:loading" : "mdi:refresh"}
                className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Icon icon="mdi:tag-plus-outline" className="h-4 w-4" />
              New product
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-start gap-2">
            <Icon icon="mdi:alert-circle-outline" className="h-4 w-4 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-[0.16em]">Product catalogue</h2>
            <span className="text-[11px] text-gray-400">{products.length} items</span>
          </div>

          {isLoading ? (
            <div className="p-6 text-xs text-gray-500">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="p-6 text-xs text-gray-500">
              No products available yet. Use &quot;New product&quot; to add one.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead>
                  <tr className="text-[11px] uppercase tracking-[0.16em] text-gray-400 border-b bg-gray-50/60">
                    <th className="text-left py-2 pl-4 pr-3">Product</th>
                    <th className="text-left py-2 px-3">Category</th>
                    <th className="text-right py-2 px-3">Price</th>
                    <th className="text-center py-2 px-3">Status</th>
                    <th className="text-right py-2 pr-4 pl-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b last:border-b-0 hover:bg-slate-50/60">
                      <td className="py-2 pl-4 pr-3 align-top">
                        <div className="flex items-start gap-2">
                          {p.image_url ? (
                            <img
                              src={p.image_url}
                              alt={p.name}
                              className="h-8 w-8 rounded-md object-cover border border-gray-100"
                            />
                          ) : (
                            <div className="h-8 w-8 rounded-md bg-slate-100 flex items-center justify-center">
                              <Icon icon="mdi:image-off-outline" className="h-4 w-4 text-gray-400" />
                            </div>
                          )}
                          <div>
                            <p className="text-gray-900 font-medium line-clamp-1">{p.name}</p>
                            <p className="text-[11px] text-gray-400 line-clamp-2">
                              {p.description || "No description"}
                            </p>
                            <p className="text-[11px] text-gray-400 mt-0.5">ID: {p.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2 px-3 align-top text-gray-700">
                        <span className="text-[11px] uppercase tracking-[0.12em]">
                          {p.category_name || `Category #${p.category_id}`}
                        </span>
                      </td>
                      <td className="py-2 px-3 align-top text-right text-gray-900 font-semibold">
                        {formatPriceLKR(p.price)}
                      </td>
                      <td className="py-2 px-3 align-top text-center">
                        <button
                          type="button"
                          onClick={() => toggleActive(p)}
                          className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[10px] font-semibold border ${
                            p.is_active
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-gray-100 text-gray-600 border-gray-200"
                          }`}
                        >
                          <Icon
                            icon={p.is_active ? "mdi:check-circle-outline" : "mdi:close-circle-outline"}
                            className="h-3.5 w-3.5 mr-1"
                          />
                          {p.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="py-2 pr-4 pl-3 align-top text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
                        >
                          <Icon icon="mdi:pencil-outline" className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Create Product Modal */}
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-5 relative">
              <button
                type="button"
                onClick={closeModals}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              >
                <Icon icon="mdi:close" className="h-4 w-4" />
              </button>

              <h2 className="text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <Icon icon="mdi:tag-plus-outline" className="h-4 w-4 text-indigo-600" />
                New product
              </h2>
              <p className="text-[11px] text-gray-500 mb-3">Create a new product for your catalogue.</p>

              <form onSubmit={handleCreateProduct} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={formValues.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={formValues.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                    placeholder="Optional"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">Price (LKR)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formValues.price}
                      onChange={(e) => handleChange("price", e.target.value)}
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">Category ID</label>
                    <input
                      type="number"
                      min="1"
                      value={formValues.category_id}
                      onChange={(e) => handleChange("category_id", e.target.value)}
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                    <p className="mt-1 text-[10px] text-gray-400">
                      For example: 1 = Electronics, 2 = Fashion (based on how your store is set up).
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={formValues.image_url}
                    onChange={(e) => handleChange("image_url", e.target.value)}
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Optional image URL"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={closeModals}
                    className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1 rounded-full bg-indigo-600 px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                  >
                    <Icon icon="mdi:content-save-outline" className="h-3.5 w-3.5" />
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Product Modal */}
        {isEditModalOpen && editingProduct && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-5 relative">
              <button
                type="button"
                onClick={closeModals}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              >
                <Icon icon="mdi:close" className="h-4 w-4" />
              </button>

              <h2 className="text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <Icon icon="mdi:tag-edit-outline" className="h-4 w-4 text-indigo-600" />
                Edit product
              </h2>
              <p className="text-[11px] text-gray-500 mb-3">Update details for this product.</p>

              <form onSubmit={handleUpdateProduct} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={formValues.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={formValues.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                    placeholder="Optional"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">Price (LKR)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formValues.price}
                      onChange={(e) => handleChange("price", e.target.value)}
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">Category ID</label>
                    <input
                      type="number"
                      min="1"
                      value={formValues.category_id}
                      onChange={(e) => handleChange("category_id", e.target.value)}
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={formValues.image_url}
                    onChange={(e) => handleChange("image_url", e.target.value)}
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      id="is_active"
                      type="checkbox"
                      checked={formValues.is_active}
                      onChange={(e) => handleChange("is_active", e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <label htmlFor="is_active" className="text-[11px] font-medium text-gray-700">
                      Product is active / visible
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={closeModals}
                      className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1 rounded-full bg-indigo-600 px-4 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700"
                    >
                      <Icon icon="mdi:content-save-outline" className="h-3.5 w-3.5" />
                      Save
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageProductsPage;
