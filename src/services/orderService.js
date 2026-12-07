
import api from "./api";

// Place a new order
export const placeOrder = async (orderData) => {
  const response = await api.post("/orders", orderData);
  return response.data;
};

// Get all orders
export const getOrders = async () => {
  const response = await api.get("/orders");
  return response.data;
};
