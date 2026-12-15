
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  getOrders,
  placeOrder,
  getOrderById,
  patchOrder
} from "../../services/orderService";

// Fetch orders belonging to the logged-in user
export const fetchOrders = createAsyncThunk(
  "orders/fetchOrders",
  async (userId, { rejectWithValue }) => {
    try {
      const data = await getOrders(userId);

      const sortedOrders = data.sort(
        (a, b) =>
          new Date(b.orderDate) - new Date(a.orderDate)
      );

      return sortedOrders;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch orders"
      );
    }
  }
);

// Cancel an order through JSON Server. Only orders in Placed status can be cancelled.
export const cancelOrder = createAsyncThunk(
  "orders/cancelOrder",
  async (orderId, { rejectWithValue }) => {
    try {
      const existingOrder = await getOrderById(orderId);

      if (String(existingOrder.status || "Placed").toLowerCase() !== "placed") {
        return rejectWithValue("Only placed orders can be cancelled.");
      }

      const updatedOrder = await patchOrder(orderId, {
        status: "Cancelled",
        cancelledAt: new Date().toISOString()
      });

      return updatedOrder;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to cancel order"
      );
    }
  }
);

// Create a new order through the API
export const createOrder = createAsyncThunk(
  "orders/createOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      const newOrder = await placeOrder(orderData);
      return newOrder;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to place order"
      );
    }
  }
);

const orderSlice = createSlice({
  name: "orders",

  initialState: {
    orders: [],
    loading: false,
    creating: false,
    error: null
  },

  reducers: {
    clearOrders: (state) => {
      state.orders = [];
      state.error = null;
      state.loading = false;
      state.creating = false;
    }
  },

  extraReducers: (builder) => {
    builder

      // Fetch orders
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })

      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Failed to fetch orders";
      })

      // Create order
      .addCase(createOrder.pending, (state) => {
        state.creating = true;
        state.error = null;
      })

      .addCase(createOrder.fulfilled, (state, action) => {
        state.creating = false;

        // Add the newly created order to Redux
        state.orders = [
          action.payload,
          ...state.orders.filter(
            (order) => order.id !== action.payload.id
          )
        ].sort(
          (a, b) =>
            new Date(b.orderDate) - new Date(a.orderDate)
        );
      })

      .addCase(createOrder.rejected, (state, action) => {
        state.creating = false;
        state.error =
          action.payload || "Failed to place order";
      })

      // Cancel order
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.orders = state.orders.map((order) =>
          String(order.id) === String(action.payload.id)
            ? action.payload
            : order
        );
      });
  }
});

export const { clearOrders } = orderSlice.actions;

export default orderSlice.reducer;
