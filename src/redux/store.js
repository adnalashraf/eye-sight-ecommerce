
import { configureStore } from "@reduxjs/toolkit";

import productReducer from "./slice/productSlice";
import cartReducer from "./slice/cartSlice";
import wishlistReducer from "./slice/wishlistSlice";
import authReducer from "./slice/authSlice";
import orderReducer from "./slice/orderSlice";

export const store = configureStore({
  reducer: {
    products: productReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    auth: authReducer,
    orders: orderReducer,
  },
});
