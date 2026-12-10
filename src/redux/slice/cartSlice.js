
import { createSlice } from "@reduxjs/toolkit";

// Get the current user's saved cart
const getSavedCart = () => {
  try {
    const savedUser = JSON.parse(
      localStorage.getItem("user") || "null"
    );

    const userId = savedUser?.id || "guest";
    const savedCart = localStorage.getItem(`cartItems_${userId}`);

    const parsedCart = savedCart ? JSON.parse(savedCart) : [];

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch {
    return [];
  }
};

const cartSlice = createSlice({
  name: "cart",

  initialState: {
    cartItems: getSavedCart()
  },

  reducers: {
    addToCart: (state, action) => {
      const product = action.payload;

      const existing = state.cartItems.find(
        (item) => item.id === product.id
      );

      const requestedQuantity = Math.max(
        1,
        Number(product.quantity) || 1
      );

      const stock = Number(product.stock);

      if (existing) {
        const newQuantity =
          existing.quantity + requestedQuantity;

        existing.quantity = Number.isFinite(stock)
          ? Math.min(stock, newQuantity)
          : newQuantity;
      } else {
        const quantity = Number.isFinite(stock)
          ? Math.min(stock, requestedQuantity)
          : requestedQuantity;

        if (quantity > 0) {
          state.cartItems.push({
            ...product,
            quantity
          });
        }
      }
    },

    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter(
        (item) => item.id !== action.payload
      );
    },

    increaseQuantity: (state, action) => {
      const item = state.cartItems.find(
        (item) => item.id === action.payload
      );

      if (!item) return;

      const stock = Number(item.stock);

      if (!Number.isFinite(stock) || item.quantity < stock) {
        item.quantity += 1;
      }
    },

    decreaseQuantity: (state, action) => {
      const item = state.cartItems.find(
        (item) => item.id === action.payload
      );

      if (item && item.quantity > 1) {
        item.quantity -= 1;
      }
    },

    clearCart: (state) => {
      state.cartItems = [];
    },

    setCartItems: (state, action) => {
      state.cartItems = Array.isArray(action.payload)
        ? action.payload
        : [];
    }
  }
});

export const {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  setCartItems
} = cartSlice.actions;

export default cartSlice.reducer;
