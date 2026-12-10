
import api from "./api";

// GET: Fetch all orders
export const getOrders = async (userId) => {
  const response = await api.get("/orders", {
    params: userId ? { userId } : {}
  });

  return response.data;
};

// GET: Fetch one order
export const getOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);
  return response.data;
};

// POST: Place a new order
export const placeOrder = async (orderData) => {
  const response = await api.post("/orders", orderData);
  return response.data;
};

// PUT: Update an order
export const updateOrder = async (id, orderData) => {
  const response = await api.put(`/orders/${id}`, orderData);
  return response.data;
};

// PATCH: Partially update an order
export const patchOrder = async (id, orderData) => {
  const response = await api.patch(`/orders/${id}`, orderData);
  return response.data;
};

// DELETE: Delete an order
export const deleteOrder = async (id) => {
  const response = await api.delete(`/orders/${id}`);
  return response.data;
};
