
import api from "./api";

// Register user
export const registerUser = async (userData) => {
  const response = await api.post("/users", userData);
  return response.data;
};

// Login user
export const loginUser = async (email, password) => {
  const response = await api.get(
    `/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
  );

  if (response.data.length === 0) {
    throw new Error("Invalid email or password");
  }

  return response.data[0];
};
