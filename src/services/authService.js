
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
  // Check whether the email already exists
  const response = await api.get("/users");

  const users = response.data;

  const existingUser = users.find(
    (user) =>
      user.email?.trim().toLowerCase() ===
      userData.email.trim().toLowerCase()
  );

  if (existingUser) {
    throw new Error("This email is already registered. Please login.");
  }

  // Register only if the email is new
  const registerResponse = await api.post("/users", userData);

  return registerResponse.data;
};

// GET: Login user
export const loginUser = async (email, password) => {
  const response = await api.get("/users", {
    params: {
      email: email.trim(),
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
