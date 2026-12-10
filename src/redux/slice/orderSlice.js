
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { getOrders } from "../../services/orderService";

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

const orderSlice = createSlice({
  name: "orders",

  initialState: {
    orders: [],
    loading: false,
    error: null
  },

  reducers: {
    clearOrders: (state) => {
      state.orders = [];
      state.error = null;
      state.loading = false;
    }
  },

  extraReducers: (builder) => {
    builder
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
      });
  }
});

export const { clearOrders } = orderSlice.actions;

export default orderSlice.reducer;
