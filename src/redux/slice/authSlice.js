
import { createSlice } from "@reduxjs/toolkit";

const savedUser = localStorage.getItem("user");

const authSlice = createSlice({
  name: "auth",

  initialState: {
    user: savedUser ? JSON.parse(savedUser) : null,
    isLoggedIn: savedUser ? true : false
  },

  reducers: {
    login: (state, action) => {
      state.user = action.payload;
      state.isLoggedIn = true;

      localStorage.setItem(
        "user",
        JSON.stringify(action.payload)
      );
    },

    logout: (state) => {
      state.user = null;
      state.isLoggedIn = false;

      localStorage.removeItem("user");
    }
  }
});

export const { login, logout } = authSlice.actions;

export default authSlice.reducer;
