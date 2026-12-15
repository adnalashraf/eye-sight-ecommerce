
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

// Convert a JSON Server cart record into a Redux cart item
const formatCartItem = (record) => {
  const product = record.product || {};

  return {
    ...product,
    id: String(record.productId ?? product.id),
    quantity: Number(record.quantity) || 1,
    _cartRecordId: String(record.id),
  };
};

// Safely read the maximum available stock
const getMaximumStock = (stockValue) => {
  if (
    stockValue === null ||
    stockValue === undefined ||
    stockValue === ""
  ) {
    return Infinity;
  }

  const stock = Number(stockValue);

  return Number.isFinite(stock) ? stock : Infinity;
};

// Fetch the logged-in user's cart
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (userId, { rejectWithValue }) => {
    try {
      if (!userId) {
        return rejectWithValue("User ID is required");
      }

      const response = await api.get("/carts", {
        params: { userId: String(userId) },
      });

      return response.data.map(formatCartItem);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch cart"
      );
    }
  }
);

// Add a product to the cart
export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async ({ userId, product, quantity = 1 }, { rejectWithValue }) => {
    try {
      if (!userId || !product?.id) {
        return rejectWithValue("User and product are required");
      }

      const response = await api.get("/carts", {
        params: {
          userId: String(userId),
          productId: String(product.id),
        },
      });

      const existingItem = response.data[0];
      const requestedQuantity = Math.max(1, Number(quantity) || 1);
      const maximum = getMaximumStock(product.stock);

      if (maximum <= 0) {
        return rejectWithValue("This product is out of stock");
      }

      if (existingItem) {
        const currentQuantity = Number(existingItem.quantity) || 1;

        const newQuantity = Math.min(
          currentQuantity + requestedQuantity,
          maximum
        );

        const updated = await api.patch(
          `/carts/${existingItem.id}`,
          { quantity: newQuantity }
        );

        return formatCartItem(updated.data);
      }

      const safeQuantity = Math.min(requestedQuantity, maximum);

      const newRecord = await api.post("/carts", {
        userId: String(userId),
        productId: String(product.id),
        product: {
          ...product,
          id: String(product.id),
        },
        quantity: safeQuantity,
      });

      return formatCartItem(newRecord.data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add product to cart"
      );
    }
  }
);

// Update quantity using the actual JSON Server cart-record ID
export const updateCartQuantity = createAsyncThunk(
  "cart/updateCartQuantity",
  async (
    { userId, productId, cartRecordId, quantity },
    { rejectWithValue }
  ) => {
    try {
      if (!userId || !productId || !cartRecordId) {
        return rejectWithValue(
          "User ID, product ID and cart record ID are required"
        );
      }

      const requestedQuantity = Number(quantity);

      if (
        !Number.isInteger(requestedQuantity) ||
        requestedQuantity < 1
      ) {
        return rejectWithValue("Quantity must be at least 1");
      }

      // Get the exact cart record
      const response = await api.get(`/carts/${cartRecordId}`);

      const existingItem = response.data;

      // Verify that this record belongs to the logged-in user
      if (
        String(existingItem.userId) !== String(userId) ||
        String(existingItem.productId) !== String(productId)
      ) {
        return rejectWithValue("Cart item does not belong to this user");
      }

      const product = existingItem.product || {};
      const maximum = getMaximumStock(product.stock);

      if (maximum <= 0) {
        return rejectWithValue("This product is out of stock");
      }

      const safeQuantity = Math.min(requestedQuantity, maximum);

      // Save the new quantity in JSON Server
      const updated = await api.patch(
        `/carts/${cartRecordId}`,
        { quantity: safeQuantity }
      );

      return formatCartItem(updated.data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update quantity"
      );
    }
  }
);

// Remove a product from the cart
export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async ({ userId, productId }, { rejectWithValue }) => {
    try {
      if (!userId || !productId) {
        return rejectWithValue("User and product are required");
      }

      const response = await api.get("/carts", {
        params: {
          userId: String(userId),
          productId: String(productId),
        },
      });

      await Promise.all(
        response.data.map((item) =>
          api.delete(`/carts/${item.id}`)
        )
      );

      return String(productId);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to remove cart item"
      );
    }
  }
);

// Clear all cart records belonging to a user
export const clearCart = createAsyncThunk(
  "cart/clearCart",
  async (userId, { rejectWithValue }) => {
    try {
      if (!userId) {
        return rejectWithValue("User ID is required");
      }

      const response = await api.get("/carts", {
        params: { userId: String(userId) },
      });

      await Promise.all(
        response.data.map((item) =>
          api.delete(`/carts/${item.id}`)
        )
      );

      return true;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to clear cart"
      );
    }
  }
);

const cartSlice = createSlice({
  name: "cart",

  initialState: {
    cartItems: [],
    loading: false,
    error: null,
  },

  reducers: {
    setCartItems: (state, action) => {
      state.cartItems = Array.isArray(action.payload)
        ? action.payload
        : [];
    },
  },

  extraReducers: (builder) => {
    builder

      // Fetch cart
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.cartItems = action.payload;
        state.error = null;
      })

      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch cart";
      })

      // Add to cart
      .addCase(addToCart.fulfilled, (state, action) => {
        const updatedItem = action.payload;

        const existingIndex = state.cartItems.findIndex(
          (item) =>
            String(item._cartRecordId) ===
            String(updatedItem._cartRecordId)
        );

        if (existingIndex !== -1) {
          state.cartItems[existingIndex] = updatedItem;
        } else {
          state.cartItems.push(updatedItem);
        }

        state.error = null;
      })

      .addCase(addToCart.rejected, (state, action) => {
        state.error = action.payload || "Failed to add cart item";
      })

      // Remove from cart
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.cartItems = state.cartItems.filter(
          (item) => String(item.id) !== action.payload
        );

        state.error = null;
      })

      .addCase(removeFromCart.rejected, (state, action) => {
        state.error = action.payload || "Failed to remove cart item";
      })

      // Update quantity
      .addCase(updateCartQuantity.fulfilled, (state, action) => {
        const updatedItem = action.payload;

        state.cartItems = state.cartItems.map((item) =>
          String(item._cartRecordId) ===
          String(updatedItem._cartRecordId)
            ? updatedItem
            : item
        );

        state.error = null;
      })

      .addCase(updateCartQuantity.rejected, (state, action) => {
        state.error = action.payload || "Failed to update quantity";
      })

      // Clear cart
      .addCase(clearCart.fulfilled, (state) => {
        state.cartItems = [];
        state.error = null;
      })

      .addCase(clearCart.rejected, (state, action) => {
        state.error = action.payload || "Failed to clear cart";
      });
  },
});

export const { setCartItems } = cartSlice.actions;

export default cartSlice.reducer;
