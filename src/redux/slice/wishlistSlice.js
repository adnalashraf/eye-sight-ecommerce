
import { createSlice } from "@reduxjs/toolkit";

// Load saved wishlist for the current user
const getSavedWishlist = () => {
  try {
    const user = JSON.parse(
      localStorage.getItem("user") || "null"
    );

    const userId = user?.id || "guest";

    const savedWishlist = localStorage.getItem(
      `wishlistItems_${userId}`
    );

    const parsedWishlist = savedWishlist
      ? JSON.parse(savedWishlist)
      : [];

    return Array.isArray(parsedWishlist)
      ? parsedWishlist
      : [];
  } catch {
    return [];
  }
};

const wishlistSlice = createSlice({
  name: "wishlist",

  initialState: {
    wishlistItems: getSavedWishlist()
  },

  reducers: {
    addToWishlist: (state, action) => {
      const exists = state.wishlistItems.find(
        (item) => item.id === action.payload.id
      );

      if (!exists) {
        state.wishlistItems.push(action.payload);
      }
    },

    removeFromWishlist: (state, action) => {
      state.wishlistItems = state.wishlistItems.filter(
        (item) => item.id !== action.payload
      );
    },

    clearWishlist: (state) => {
      state.wishlistItems = [];
    },

    setWishlistItems: (state, action) => {
      state.wishlistItems = Array.isArray(action.payload)
        ? action.payload
        : [];
    }
  }
});

export const {
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  setWishlistItems
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
