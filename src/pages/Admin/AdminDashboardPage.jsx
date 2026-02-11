// src/pages/Admin/AdminDashboardPage.jsx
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

function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [summaryRes, ordersRes, lowStockRes] = await Promise.all([
        axiosClient.get("/api/admin/summary"),
        axiosClient.get("/api/admin/recent-orders", {
          params: { limit: 10 },
        }),
        axiosClient.get("/api/admin/low-stock", {
          params: { threshold: 10 },
        }),
      ]);

      setSummary(summaryRes.data);
      setRecentOrders(ordersRes.data || []);
      setLowStock(lowStockRes.data || []);
    } catch (err) {
      const msg =
        err?.response?.data?.detail || err?.response?.data?.message || err?.message || "Failed to load dashboard.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const ordersByStatus = summary?.orders_by_status || {};
  const usersByRole = summary?.users_by_role || [];

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-indigo-500 mb-1">Store dashboard</p>
            <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Store overview</h1>
            <p className="text-xs text-gray-500 max-w-md">
              Quick snapshot of customers, orders and stock levels to help you manage your store.
            </p>
          </div>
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
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-start gap-2">
            <Icon icon="mdi:alert-circle-outline" className="h-4 w-4 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && !summary && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 rounded-2xl bg-white border border-gray-100 shadow-sm animate-pulse" />
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-52 rounded-2xl bg-white border border-gray-100 shadow-sm animate-pulse" />
              <div className="h-52 rounded-2xl bg-white border border-gray-100 shadow-sm animate-pulse" />
            </div>
          </div>
        )}

        {summary && (
          <>
            {/* Top KPIs */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <Icon icon="mdi:account-group-outline" className="h-5 w-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-[11px] text-gray-500 uppercase tracking-[0.16em]">Customers</p>
                  <p className="text-xl font-semibold text-gray-900">{summary.total_users}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-sky-50 flex items-center justify-center">
                  <Icon icon="mdi:cart-check" className="h-5 w-5 text-sky-600" />
                </div>
                <div>
                  <p className="text-[11px] text-gray-500 uppercase tracking-[0.16em]">Orders</p>
                  <p className="text-xl font-semibold text-gray-900">{summary.total_orders}</p>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <Icon icon="mdi:cash-multiple" className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-[11px] text-gray-500 uppercase tracking-[0.16em]">Confirmed revenue</p>
                  <p className="text-xl font-semibold text-gray-900">
                    {formatPriceLKR(summary.total_confirmed_revenue)}
                  </p>
                </div>
              </div>
            </section>

            {/* Middle: Orders by status + Users by role */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-[0.16em]">Orders by status</h2>
                  <Icon icon="mdi:chart-donut-variant" className="h-4 w-4 text-gray-400" />
                </div>
                {Object.keys(ordersByStatus).length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No orders yet. New orders will appear here once customers start buying.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {Object.entries(ordersByStatus).map(([status, count]) => (
                      <li
                        key={status}
                        className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2 bg-gray-50/60"
                      >
                        <span className="inline-flex items-center gap-2 text-gray-700">
                          <span className="h-2.5 w-2.5 rounded-full bg-indigo-400" />
                          <span className="font-medium uppercase tracking-[0.12em] text-[11px]">{status}</span>
                        </span>
                        <span className="text-xs font-semibold text-gray-900">{count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-[0.16em]">Users by role</h2>
                  <Icon icon="mdi:account-cog" className="h-4 w-4 text-gray-400" />
                </div>
                {usersByRole.length === 0 ? (
                  <p className="text-xs text-gray-500">No users found yet.</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {usersByRole.map((row) => (
                      <li
                        key={row.role}
                        className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2 bg-gray-50/60"
                      >
                        <span className="inline-flex items-center gap-2 text-gray-700">
                          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                          <span className="font-medium uppercase tracking-[0.12em] text-[11px]">{row.role}</span>
                        </span>
                        <span className="text-xs font-semibold text-gray-900">{row.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            {/* Bottom: Recent orders + Low stock */}
            <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-4">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-[0.16em]">Recent orders</h2>
                  <span className="text-[11px] text-gray-400">Last {recentOrders.length || 0} records</span>
                </div>

                {recentOrders.length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No orders recorded yet. New orders will show up here in real time.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-xs">
                      <thead>
                        <tr className="text-[11px] uppercase tracking-[0.16em] text-gray-400 border-b">
                          <th className="text-left py-2 pr-4">Order</th>
                          <th className="text-left py-2 pr-4">Customer</th>
                          <th className="text-left py-2 pr-4">Status</th>
                          <th className="text-right py-2">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map((o) => (
                          <tr key={o.order_id} className="border-b last:border-b-0">
                            <td className="py-2 pr-4 text-gray-800">
                              <span className="font-medium">#{o.order_id}</span>
                              <span className="block text-[11px] text-gray-400">
                                {new Date(o.created_at).toLocaleString()}
                              </span>
                            </td>
                            <td className="py-2 pr-4">
                              <span className="block text-gray-800 font-medium">{o.customer_name}</span>
                              <span className="block text-[11px] text-gray-400">{o.customer_email}</span>
                            </td>
                            <td className="py-2 pr-4">
                              <span className="inline-flex items-center rounded-full bg-gray-900/5 px-2 py-0.5 text-[11px] uppercase tracking-[0.12em] text-gray-700">
                                {o.status}
                              </span>
                            </td>
                            <td className="py-2 text-right text-gray-900 font-semibold">
                              {formatPriceLKR(o.total_amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xs font-semibold text-gray-800 uppercase tracking-[0.16em]">Low stock alert</h2>
                  <Icon icon="mdi:alert-outline" className="h-4 w-4 text-amber-500" />
                </div>

                {lowStock.length === 0 ? (
                  <p className="text-xs text-gray-500">No items are currently below the stock threshold.</p>
                ) : (
                  <ul className="space-y-2 text-xs">
                    {lowStock.map((item) => (
                      <li
                        key={item.product_id}
                        className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50/70 px-3 py-2"
                      >
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-900">{item.product_name}</span>
                          <span className="text-[11px] text-gray-500">Product ID: {item.product_id}</span>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                          <Icon icon="mdi:arrow-down-thin" className="h-3.5 w-3.5 text-amber-500" />
                          {item.quantity} left
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboardPage;
