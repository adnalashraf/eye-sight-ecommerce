
import api from "./api";

// GET: Fetch all products
export const getProducts = async () => {
  const response = await api.get("/products");
  return response.data;
};

// GET: Fetch one product
export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);
  return response.data;
};

// POST: Create a product
export const createProduct = async (productData) => {
  const response = await api.post("/products", productData);
  return response.data;
};

// PUT: Update a product
export const updateProduct = async (id, productData) => {
  const response = await api.put(`/products/${id}`, productData);
  return response.data;
};

// PATCH: Partially update a product
export const patchProduct = async (id, productData) => {
  const response = await api.patch(`/products/${id}`, productData);
  return response.data;
};

// DELETE: Delete a product
export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};
