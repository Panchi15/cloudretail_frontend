import React, { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addToCart = (product, quantity = 1) => {
    if (!product || typeof product.id === "undefined") {
      console.error("addToCart called without a valid product");
      return;
    }

    const qty = Number(quantity) || 1;

    setItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.product.id === product.id);

      if (existingIndex === -1) {
        return [...prev, { product, quantity: qty }];
      }

      const updated = [...prev];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + qty,
      };
      return updated;
    });
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    const qty = Number(quantity);

    setItems((prev) => {
      if (Number.isNaN(qty) || qty <= 0) {
        // If quantity is invalid or <= 0, remove item
        return prev.filter((item) => item.product.id !== productId);
      }

      return prev.map((item) => (item.product.id === productId ? { ...item, quantity: qty } : item));
    });
  };

  const clearCart = () => {
    setItems([]);
  };

  const totals = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    const totalAmount = items.reduce((sum, item) => {
      const price = Number(item.product.price) || 0;
      return sum + price * item.quantity;
    }, 0);

    return { totalItems, totalAmount };
  }, [items]);

  const value = {
    items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems: totals.totalItems,
    totalAmount: totals.totalAmount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
