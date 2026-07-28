import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import { orderService } from "../services/orderService";

const OrdersContext = createContext(null);

export function OrdersProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState([]);

  const refreshOrders = useCallback(async () => {
    if (isAuthenticated && user) {
      const data = await orderService.getUserOrders();
      setOrders(data || []);
    } else {
      setOrders([]);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  const addOrder = async (order) => {
    if (!isAuthenticated || !user) return;
    const newOrder = await orderService.createOrder(order);
    await refreshOrders();
    return newOrder;
  };

  const cancelOrder = async (orderId) => {
    if (!isAuthenticated || !user) return;
    // API doesn't currently support cancel directly but could be added
  };

  return (
    <OrdersContext.Provider value={{ orders, addOrder, cancelOrder, refreshOrders }}>
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within an OrdersProvider");
  return ctx;
}
