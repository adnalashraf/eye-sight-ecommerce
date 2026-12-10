
import {
  configureStore,
  createListenerMiddleware,
  isAnyOf
} from "@reduxjs/toolkit";

import productReducer from "./slice/productSlice";

import cartReducer, {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
  setCartItems
} from "./slice/cartSlice";

import wishlistReducer, {
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  setWishlistItems
} from "./slice/wishlistSlice";

import authReducer, {
  login,
  logout
} from "./slice/authSlice";

import orderReducer from "./slice/orderSlice";

// Create listener middleware
const listenerMiddleware = createListenerMiddleware();

// Generate user-specific storage keys
const getCartStorageKey = (user) =>
  `cartItems_${user?.id || "guest"}`;

const getWishlistStorageKey = (user) =>
  `wishlistItems_${user?.id || "guest"}`;

// Safely load saved data
const loadSavedItems = (key) => {
  try {
    const savedItems = localStorage.getItem(key);
    const parsedItems = savedItems
      ? JSON.parse(savedItems)
      : [];

    return Array.isArray(parsedItems) ? parsedItems : [];
  } catch {
    return [];
  }
};

// Save cart whenever cart operations happen
listenerMiddleware.startListening({
  matcher: isAnyOf(
    addToCart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart
  ),

  effect: (_, listenerApi) => {
    const state = listenerApi.getState();
    const key = getCartStorageKey(state.auth.user);

    localStorage.setItem(
      key,
      JSON.stringify(state.cart.cartItems)
    );
  }
});

// Save wishlist whenever wishlist operations happen
listenerMiddleware.startListening({
  matcher: isAnyOf(
    addToWishlist,
    removeFromWishlist,
    clearWishlist
  ),

  effect: (_, listenerApi) => {
    const state = listenerApi.getState();
    const key = getWishlistStorageKey(state.auth.user);

    localStorage.setItem(
      key,
      JSON.stringify(state.wishlist.wishlistItems)
    );
  }
});

// Handle login: save user and load their cart and wishlist
listenerMiddleware.startListening({
  actionCreator: login,

  effect: (action, listenerApi) => {
    const user = action.payload;

    localStorage.setItem(
      "user",
      JSON.stringify(user)
    );

    const cart = loadSavedItems(getCartStorageKey(user));
    const wishlist = loadSavedItems(
      getWishlistStorageKey(user)
    );

    listenerApi.dispatch(setCartItems(cart));
    listenerApi.dispatch(setWishlistItems(wishlist));
  }
});

// Handle logout: remove login and clear active data
listenerMiddleware.startListening({
  actionCreator: logout,

  effect: (_, listenerApi) => {
    localStorage.removeItem("user");

    listenerApi.dispatch(setCartItems([]));
    listenerApi.dispatch(setWishlistItems([]));
  }
});

// Configure Redux store
export const store = configureStore({
  reducer: {
    products: productReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    auth: authReducer,
    orders: orderReducer
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(
      listenerMiddleware.middleware
    )
});
