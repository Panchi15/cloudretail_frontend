// src/pages/Admin/ManageInventoryPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import axiosClient from "@/api/axiosClient";

function ManageInventoryPage() {
  const [inventory, setInventory] = useState([]); // [{product_id, quantity}]
  const [products, setProducts] = useState([]); // Products from /api/products/list
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [editQuantity, setEditQuantity] = useState("");
  const [createProductId, setCreateProductId] = useState("");
  const [createQuantity, setCreateQuantity] = useState("");

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [invRes, productsRes] = await Promise.all([
        axiosClient.get("/api/inventory/list"),
        axiosClient.get("/api/products/list"),
      ]);
      setInventory(invRes.data || []);
      setProducts(productsRes.data || []);
    } catch (err) {
      const msg =
        err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Failed to load inventory.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const inventoryByProductId = useMemo(() => {
    const map = new Map();
    inventory.forEach((row) => map.set(row.product_id, row.quantity));
    return map;
  }, [inventory]);

  const productsWithInventory = useMemo(() => {
    return products.map((p) => ({
      ...p,
      inventoryQuantity: inventoryByProductId.get(p.id) ?? null,
    }));
  }, [products, inventoryByProductId]);

  const productsWithoutInventory = useMemo(
    () => productsWithInventory.filter((p) => p.inventoryQuantity === null),
    [productsWithInventory],
  );

  const openEditModal = (productId, currentQty) => {
    setSelectedProductId(productId);
    setEditQuantity(String(currentQty ?? 0));
    setIsEditModalOpen(true);
  };

  const openCreateModal = () => {
    if (productsWithoutInventory.length > 0) {
      setCreateProductId(String(productsWithoutInventory[0].id));
    } else {
      setCreateProductId("");
    }
    setCreateQuantity("0");
    setIsCreateModalOpen(true);
  };

  const closeModals = () => {
    setIsEditModalOpen(false);
    setIsCreateModalOpen(false);
    setSelectedProductId(null);
    setEditQuantity("");
    setCreateProductId("");
    setCreateQuantity("");
  };

  const handleUpdateInventory = async (e) => {
    e.preventDefault();
    if (!selectedProductId) return;

    const qtyNumber = Number(editQuantity);
    if (Number.isNaN(qtyNumber) || qtyNumber < 0) {
      alert("Quantity must be a non-negative number.");
      return;
    }

    try {
      await axiosClient.patch(`/api/inventory/${selectedProductId}/update`, {
        quantity: qtyNumber,
      });
      await loadData();
      closeModals();
    } catch (err) {
      const msg =
        err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Failed to update inventory.";
      alert(msg);
    }
  };

  const handleCreateInventory = async (e) => {
    e.preventDefault();
    const pid = Number(createProductId);
    const qty = Number(createQuantity);

    if (!pid || Number.isNaN(pid)) {
      alert("Please select a valid product.");
      return;
    }
    if (Number.isNaN(qty) || qty < 0) {
      alert("Quantity must be a non-negative number.");
      return;
    }

    try {
      await axiosClient.post("/api/inventory/create", {
        product_id: pid,
        quantity: qty,
      });
      await loadData();
      closeModals();
    } catch (err) {
      const msg =
        err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Failed to create inventory.";
      alert(msg);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-indigo-500 mb-1">Inventory</p>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Manage stock levels</h1>
            <p className="text-xs text-gray-500 max-w-md">
              View and update stock quantities for each product in your store.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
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
              <Icon icon="mdi:warehouse-plus" className="h-4 w-4" />
              Add stock record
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
            <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-[0.16em]">Products &amp; stock</h2>
            <span className="text-[11px] text-gray-400">{productsWithInventory.length} products</span>
          </div>

          {isLoading ? (
            <div className="p-6 text-xs text-gray-500">Loading inventory...</div>
          ) : productsWithInventory.length === 0 ? (
            <div className="p-6 text-xs text-gray-500">
              No products found. First create products in the Products page.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead>
                  <tr className="text-[11px] uppercase tracking-[0.16em] text-gray-400 border-b bg-gray-50/60">
                    <th className="text-left py-2 pl-4 pr-3">Product</th>
                    <th className="text-left py-2 px-3">Category</th>
                    <th className="text-right py-2 px-3">Price</th>
                    <th className="text-right py-2 px-3">Stock</th>
                    <th className="text-right py-2 pr-4 pl-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {productsWithInventory.map((p) => {
                    const hasInventory = p.inventoryQuantity !== null;
                    const isLow = hasInventory && p.inventoryQuantity <= 5;
                    return (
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
                              <p className="text-[11px] text-gray-400">
                                ID: {p.id}
                                {p.is_active ? (
                                  <span className="ml-2 inline-flex items-center rounded-full bg-emerald-50 px-2 py-px text-[10px] font-medium text-emerald-700 border border-emerald-100">
                                    Active
                                  </span>
                                ) : (
                                  <span className="ml-2 inline-flex items-center rounded-full bg-gray-100 px-2 py-px text-[10px] font-medium text-gray-600 border border-gray-200">
                                    Inactive
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-2 px-3 align-top text-gray-700">
                          <span className="text-[11px] uppercase tracking-[0.12em]">
                            {p.category_name || `Category #${p.category_id}`}
                          </span>
                        </td>
                        <td className="py-2 px-3 align-top text-right text-gray-900 font-semibold">
                          {new Intl.NumberFormat("en-LK", {
                            style: "currency",
                            currency: "LKR",
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0,
                          }).format(Number(p.price) || 0)}
                        </td>
                        <td className="py-2 px-3 align-top text-right">
                          {hasInventory ? (
                            <span
                              className={`inline-flex items-center justify-end gap-1 text-xs font-medium ${
                                isLow ? "text-amber-700" : "text-gray-800"
                              }`}
                            >
                              {p.inventoryQuantity}
                              {isLow && <Icon icon="mdi:alert-outline" className="h-3.5 w-3.5 text-amber-500" />}
                            </span>
                          ) : (
                            <span className="text-[11px] text-gray-400 italic">No stock set</span>
                          )}
                        </td>
                        <td className="py-2 pr-4 pl-3 align-top text-right">
                          <button
                            type="button"
                            onClick={() => openEditModal(p.id, p.inventoryQuantity ?? 0)}
                            className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-700 hover:bg-gray-50"
                          >
                            <Icon icon="mdi:pencil-outline" className="h-3.5 w-3.5" />
                            {hasInventory ? "Edit stock" : "Set stock"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Edit Inventory Modal */}
        {isEditModalOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-4">
            <div className="max-w-sm w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-5 relative">
              <button
                type="button"
                onClick={closeModals}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              >
                <Icon icon="mdi:close" className="h-4 w-4" />
              </button>
              <h2 className="text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <Icon icon="mdi:warehouse" className="h-4 w-4 text-indigo-600" />
                Update stock
              </h2>
              <p className="text-[11px] text-gray-500 mb-3">Set the current stock quantity for the selected product.</p>

              <form onSubmit={handleUpdateInventory} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-gray-700 mb-1">Product ID</label>
                  <input
                    type="text"
                    value={selectedProductId ?? ""}
                    disabled
                    className="block w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-gray-700 mb-1">Stock quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={editQuantity}
                    onChange={(e) => setEditQuantity(e.target.value)}
                    className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Create Inventory Modal */}
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 px-4">
            <div className="max-w-sm w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-5 relative">
              <button
                type="button"
                onClick={closeModals}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              >
                <Icon icon="mdi:close" className="h-4 w-4" />
              </button>
              <h2 className="text-sm font-semibold text-gray-900 mb-1 flex items-center gap-2">
                <Icon icon="mdi:warehouse-plus" className="h-4 w-4 text-indigo-600" />
                Add stock for product
              </h2>
              <p className="text-[11px] text-gray-500 mb-3">
                Add an initial stock quantity for a product that doesn&apos;t have stock set yet.
              </p>

              {productsWithoutInventory.length === 0 ? (
                <p className="text-xs text-gray-500">All products already have stock set.</p>
              ) : (
                <form onSubmit={handleCreateInventory} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">Product</label>
                    <select
                      value={createProductId}
                      onChange={(e) => setCreateProductId(e.target.value)}
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    >
                      {productsWithoutInventory.map((p) => (
                        <option key={p.id} value={p.id}>
                          #{p.id} · {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-gray-700 mb-1">Initial stock quantity</label>
                    <input
                      type="number"
                      min="0"
                      value={createQuantity}
                      onChange={(e) => setCreateQuantity(e.target.value)}
                      className="block w-full rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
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
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ManageInventoryPage;
