
import { useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import TrendingProducts from "./components/TrendingProducts";
import Footer from "./components/Footer";

import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";

import ProtectedRoute from "./routes/ProtectedRoute";

import { fetchProducts } from "./redux/slice/productSlice";
import {
  fetchCart,
  setCartItems
} from "./redux/slice/cartSlice";

import {
  fetchWishlist,
  setWishlistItems
} from "./redux/slice/wishlistSlice";

const theme = {
  ink: "#0F3D33",
  deep: "#0A2B24",
  gold: "#C9A961",
  bg: "#F6F3EA",
  text: "#17201D",
  muted: "#4A5A54"
};

// Home Page
function Home() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <TrendingProducts />
      </main>

      <Footer />
    </>
  );
}

// 404 Page
function NotFound() {
  return (
    <>
      <Navbar />

      <div
        className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center"
        style={{ backgroundColor: theme.bg }}
      >
        <h1
          className="text-7xl font-extrabold"
          style={{ color: theme.ink }}
        >
          404
        </h1>

        <h2
          className="mt-4 text-2xl font-bold"
          style={{ color: theme.text }}
        >
          Page Not Found
        </h2>

        <p
          className="mt-2"
          style={{ color: theme.muted }}
        >
          Sorry, the page you are looking for does not exist.
        </p>

        <Link
          to="/"
          className="mt-6 rounded-lg px-7 py-3 font-semibold transition"
          style={{
            backgroundColor: theme.gold,
            color: theme.deep
          }}
        >
          Back to Home
        </Link>
      </div>

      <Footer />
    </>
  );
}

function App() {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);

  // Fetch products when the application starts
  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  // Restore the logged-in user's cart and wishlist
  useEffect(() => {
    if (user?.id) {
      dispatch(fetchCart(user.id));
      dispatch(fetchWishlist(user.id));
    } else {
      // Clear only Redux data.
      // Do not delete anything from JSON Server.
      dispatch(setCartItems([]));
      dispatch(setWishlistItems([]));
    }
  }, [dispatch, user?.id]);

  return (
    <BrowserRouter>
      <Routes>

        {/* Home Page: Navbar + Hero + Footer */}
        <Route
          path="/"
          element={<Home />}
        />

        {/* Complete Product Listing */}
        <Route
          path="/products"
          element={<Products />}
        />

        {/* Sunglasses collection */}
        <Route
          path="/sunglasses"
          element={<Products />}
        />

        {/* Product Details */}
        <Route
          path="/product/:id"
          element={
            <>
              <Navbar />
              <ProductDetails />
              <Footer />
            </>
          }
        />

        {/* Cart */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />

        {/* Wishlist */}
        <Route
          path="/wishlist"
          element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          }
        />

        {/* Authentication */}
        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Checkout */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        {/* Orders */}
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
