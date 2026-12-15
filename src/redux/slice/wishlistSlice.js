
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

// Convert database wishlist record into product object
const formatWishlistItem = (record) => {
  const product = record.product || {};

  return {
    ...product,
    id: String(record.productId),
    _wishlistRecordId: record.id,
    addedAt: record.addedAt || record.createdAt || null
  };
};

// Fetch wishlist for logged-in user
export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (userId, { rejectWithValue }) => {
    try {
      if (!userId) {
        return rejectWithValue("User ID is required");
      }

      const response = await api.get("/wishlists", {
        params: { userId: String(userId) }
      });

      return response.data
        .map(formatWishlistItem)
        .sort(
          (a, b) =>
            new Date(b.addedAt || 0).getTime() -
            new Date(a.addedAt || 0).getTime()
        );

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch wishlist"
      );
    }
  }
);

// Add product to wishlist
export const addToWishlist = createAsyncThunk(
  "wishlist/addToWishlist",
  async ({ userId, product }, { rejectWithValue }) => {
    try {
      if (!userId || !product?.id) {
        return rejectWithValue("User and product are required");
      }

      const response = await api.get("/wishlists", {
        params: {
          userId: String(userId),
          productId: String(product.id)
        }
      });

      // Prevent duplicate products
      if (response.data.length > 0) {
        return formatWishlistItem(response.data[0]);
      }

      // Save current date and time
      const newRecord = await api.post("/wishlists", {
        userId: String(userId),
        productId: String(product.id),
        product: {
          ...product,
          id: String(product.id)
        },
        addedAt: new Date().toISOString()
      });

      return formatWishlistItem(newRecord.data);

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add product to wishlist"
      );
    }
  }
);

// Remove product from wishlist
export const removeFromWishlist = createAsyncThunk(
  "wishlist/removeFromWishlist",
  async ({ userId, productId }, { rejectWithValue }) => {
    try {
      if (!userId || !productId) {
        return rejectWithValue("User and product are required");
      }

      const response = await api.get("/wishlists", {
        params: {
          userId: String(userId),
          productId: String(productId)
        }
      });

      await Promise.all(
        response.data.map((item) =>
          api.delete(`/wishlists/${item.id}`)
        )
      );

      return String(productId);

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to remove wishlist item"
      );
    }
  }
);

// Clear all wishlist records
export const clearWishlist = createAsyncThunk(
  "wishlist/clearWishlist",
  async (userId, { rejectWithValue }) => {
    try {
      if (!userId) {
        return rejectWithValue("User ID is required");
      }

      const response = await api.get("/wishlists", {
        params: { userId: String(userId) }
      });

      await Promise.all(
        response.data.map((item) =>
          api.delete(`/wishlists/${item.id}`)
        )
      );

      return true;

    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to clear wishlist"
      );
    }
  }
);

const wishlistSlice = createSlice({
  name: "wishlist",

  initialState: {
    wishlistItems: [],
    loading: false,
    error: null
  },

  reducers: {
    setWishlistItems: (state, action) => {
      state.wishlistItems = Array.isArray(action.payload)
        ? action.payload
        : [];
    }
  },

  extraReducers: (builder) => {
    builder

      // Fetch wishlist
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.wishlistItems = action.payload;
      })

      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to fetch wishlist";
      })

      // Add to wishlist
      .addCase(addToWishlist.fulfilled, (state, action) => {
        const newItem = action.payload;

        const alreadyExists = state.wishlistItems.some(
          (item) => String(item.id) === String(newItem.id)
        );

        if (!alreadyExists) {
          state.wishlistItems.unshift(newItem);
        }

        state.wishlistItems.sort(
          (a, b) =>
            new Date(b.addedAt || 0).getTime() -
            new Date(a.addedAt || 0).getTime()
        );

        state.error = null;
      })

      .addCase(addToWishlist.rejected, (state, action) => {
        state.error = action.payload || "Failed to add wishlist item";
      })

      // Remove from wishlist
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.wishlistItems = state.wishlistItems.filter(
          (item) => String(item.id) !== action.payload
        );

        state.error = null;
      })

      .addCase(removeFromWishlist.rejected, (state, action) => {
        state.error = action.payload || "Failed to remove wishlist item";
      })

      // Clear wishlist
      .addCase(clearWishlist.fulfilled, (state) => {
        state.wishlistItems = [];
        state.error = null;
      })

      .addCase(clearWishlist.rejected, (state, action) => {
        state.error = action.payload || "Failed to clear wishlist";
      });
  }
});

export const { setWishlistItems } = wishlistSlice.actions;

export default wishlistSlice.reducer;
