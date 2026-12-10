
import api from "./api";

// GET: Fetch all users
export const getUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

// GET: Fetch one user
export const getUserById = async (id) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

// POST: Register a new user
export const registerUser = async (userData) => {
  const response = await api.post("/users", userData);
  return response.data;
};

// GET: Login user
export const loginUser = async (email, password) => {
  const response = await api.get("/users", {
    params: {
      email,
      password
    }
  });

  if (response.data.length === 0) {
    throw new Error("Invalid email or password");
  }

  return response.data[0];
};

// PUT: Update user
export const updateUser = async (id, userData) => {
  const response = await api.put(`/users/${id}`, userData);
  return response.data;
};

// PATCH: Partially update user
export const patchUser = async (id, userData) => {
  const response = await api.patch(`/users/${id}`, userData);
  return response.data;
};

// DELETE: Delete user
export const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};
