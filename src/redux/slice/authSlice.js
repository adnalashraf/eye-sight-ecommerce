
import { createSlice } from "@reduxjs/toolkit";

// Get saved user from localStorage
const getSavedUser = () => {
  try {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) return null;

    const user = JSON.parse(savedUser);

    if (!user || typeof user !== "object" || !user.id) {
      localStorage.removeItem("user");
      return null;
    }

    // Never keep the password in localStorage
    const { password, ...safeUser } = user;

    localStorage.setItem("user", JSON.stringify(safeUser));

    return safeUser;
  } catch (error) {
    console.error("Unable to restore saved user:", error);
    localStorage.removeItem("user");
    return null;
  }
};

const savedUser = getSavedUser();

const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: savedUser,
    isLoggedIn: Boolean(savedUser)
  },

  reducers: {
    // Login
    login: (state, action) => {
      const { password, ...safeUser } = action.payload;

      state.user = safeUser;
      state.isLoggedIn = true;

      localStorage.setItem("user", JSON.stringify(safeUser));
    },

    // Logout
    logout: (state) => {
      state.user = null;
      state.isLoggedIn = false;

      // Remove only logged-in user information
      localStorage.removeItem("user");
    }
  }
});

export const { login, logout } = authSlice.actions;

export default authSlice.reducer;
