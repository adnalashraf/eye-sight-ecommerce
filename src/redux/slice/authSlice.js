
import { createSlice } from "@reduxjs/toolkit";

// Get saved user from localStorage
const getSavedUser = () => {
  try {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
};

const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: getSavedUser(),
    isLoggedIn: Boolean(getSavedUser())
  },

  reducers: {
    login: (state, action) => {
      state.user = action.payload;
      state.isLoggedIn = true;
    },

    logout: (state) => {
      state.user = null;
      state.isLoggedIn = false;
    }
  }
});

export const { login, logout } = authSlice.actions;

export default authSlice.reducer;
