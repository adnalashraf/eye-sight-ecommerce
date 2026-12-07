
import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation
} from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Footer from "./components/Footer";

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
  addToWishlist,
  removeFromWishlist
} from "./redux/slice/wishlistSlice";

import { addToCart } from "./redux/slice/cartSlice";

function Home() {
  const location = useLocation();
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [priceRange, setPriceRange] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const productsPerPage = 8;

  const { products = [], loading, error } = useSelector(
    (state) => state.products
  );

  const { wishlistItems = [] } = useSelector(
    (state) => state.wishlist
  );

  const category =
    location.pathname === "/eyeglasses"
      ? "Eyeglasses"
      : location.pathname === "/sunglasses"
      ? "Sunglasses"
      : "All";

  // Search, category and price filtering
  let filteredProducts = products.filter((product) => {
    const productName = String(product.name || "").toLowerCase();

    const matchesSearch = productName.includes(
      search.trim().toLowerCase()
    );

    const matchesCategory =
      category === "All" || product.category === category;

    const price = Number(product.price) || 0;

    let matchesPrice = true;

    if (priceRange === "under1500") {
      matchesPrice = price < 1500;
    } else if (priceRange === "1500-2000") {
      matchesPrice = price >= 1500 && price <= 2000;
    } else if (priceRange === "2000-3000") {
      matchesPrice = price > 2000 && price <= 3000;
    } else if (priceRange === "above3000") {
      matchesPrice = price > 3000;
    }

    return matchesSearch && matchesCategory && matchesPrice;
  });

  // Sorting
  if (sort === "low") {
    filteredProducts = [...filteredProducts].sort(
      (a, b) => Number(a.price) - Number(b.price)
    );
  }

  if (sort === "high") {
    filteredProducts = [...filteredProducts].sort(
      (a, b) => Number(b.price) - Number(a.price)
    );
  }

  // Pagination
  const totalPages = Math.ceil(
    filteredProducts.length / productsPerPage
  );

  const safePage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const startIndex = (safePage - 1) * productsPerPage;

  const displayedProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  // Wishlist
  const handleWishlist = (product) => {
    const exists = wishlistItems.some(
      (item) => item.id === product.id
    );

    if (exists) {
      dispatch(removeFromWishlist(product.id));
    } else {
      dispatch(addToWishlist(product));
    }
  };

  // Add to Cart
  const handleAddToCart = (product) => {
    if (Number(product.stock) <= 0) {
      alert("Sorry, this product is out of stock!");
      return;
    }

    dispatch(
      addToCart({
        ...product,
        quantity: 1
      })
    );

    alert("Product added to cart!");
  };

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, location.pathname, priceRange, sort]);

  return (
    <>
      <Navbar />

      {category === "All" && <Hero />}

      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-12 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto">

          {/* Heading */}
          <div className="mb-8 sm:mb-10">
            <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-2">
              Eye Sight Collection
            </p>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
              {category === "All"
                ? "Explore Our Collection"
                : category}
            </h1>

            <p className="text-gray-500 mt-2 text-sm sm:text-base">
              Discover premium eyewear designed for your style.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-8">

            <input
              type="text"
              placeholder="Search eyewear..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
              className="w-full border border-gray-200 bg-white px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="w-full border border-gray-200 bg-white px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="default">Default Sorting</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>

            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              aria-label="Filter by price"
              className="w-full border border-gray-200 bg-white px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Prices</option>
              <option value="under1500">Under ₹1,500</option>
              <option value="1500-2000">₹1,500 - ₹2,000</option>
              <option value="2000-3000">₹2,000 - ₹3,000</option>
              <option value="above3000">Above ₹3,000</option>
            </select>

          </div>

          {/* Loading */}
          {loading && (
            <h2 className="text-center text-xl py-16 text-gray-600">
              Loading products...
            </h2>
          )}

          {/* Error */}
          {error && (
            <div className="text-center py-16">
              <h2 className="text-xl text-red-500 font-semibold">
                Failed to fetch products.
              </h2>

              <p className="text-gray-500 mt-2">
                Please check whether JSON Server is running.
              </p>
            </div>
          )}

          {/* Products */}
          {!loading && !error && (
            <>
              <div className="flex justify-between items-center mb-5">
                <p className="text-sm text-gray-500">
                  Showing {displayedProducts.length} of{" "}
                  {filteredProducts.length} products
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-7">

                {displayedProducts.map((product) => {
                  const isWishlisted = wishlistItems.some(
                    (item) => item.id === product.id
                  );

                  const stock = Number(product.stock) || 0;

                  return (
                    <div
                      key={product.id}
                      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
                    >

                      {/* Product Image */}
                      <div className="relative bg-gray-100 overflow-hidden">

                        <Link to={`/product/${product.id}`}>
                          <img
                            src={product.image}
                            alt={product.name || "Eyewear product"}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                "https://placehold.co/600x400?text=Eye+Sight";
                            }}
                            className="w-full h-56 sm:h-60 lg:h-64 object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </Link>

                        <span className="absolute top-3 left-3 bg-white/95 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
                          {product.category}
                        </span>

                        {/* Wishlist */}
                        <button
                          type="button"
                          onClick={() => handleWishlist(product)}
                          aria-label={
                            isWishlisted
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          className="absolute top-3 right-3 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:scale-110 transition"
                        >
                          <span
                            className={`text-2xl ${
                              isWishlisted
                                ? "text-red-500"
                                : "text-gray-400"
                            }`}
                          >
                            {isWishlisted ? "♥" : "♡"}
                          </span>
                        </button>

                        {stock <= 0 && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <span className="bg-white text-gray-900 font-semibold px-4 py-2 rounded-lg">
                              Out of Stock
                            </span>
                          </div>
                        )}

                      </div>

                      {/* Product Information */}
                      <div className="p-4 sm:p-5 flex flex-col flex-1">

                        <Link to={`/product/${product.id}`}>
                          <h2 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-2 min-h-12 hover:text-blue-600 transition">
                            {product.name}
                          </h2>
                        </Link>

                        <div className="flex justify-between items-center mt-3">
                          <p className="text-xl font-bold text-blue-700">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </p>

                          <p
                            className={`text-xs font-medium ${
                              stock > 0
                                ? "text-green-600"
                                : "text-red-500"
                            }`}
                          >
                            {stock > 0 ? "In Stock" : "Unavailable"}
                          </p>
                        </div>

                        <p className="text-xs text-gray-400 mt-1">
                          {stock > 0
                            ? `${stock} items available`
                            : "Currently unavailable"}
                        </p>

                        {/* Buttons */}
                        <div className="mt-auto pt-5 space-y-2">

                          <Link
                            to={`/product/${product.id}`}
                            className="block w-full text-center border border-blue-600 text-blue-700 font-semibold py-2.5 rounded-xl hover:bg-blue-50 transition"
                          >
                            View Details
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            disabled={stock <= 0}
                            className="w-full bg-blue-600 text-white font-semibold py-2.5 rounded-xl hover:bg-blue-700 transition disabled:bg-gray-300 disabled:cursor-not-allowed"
                          >
                            {stock > 0 ? "Add to Cart" : "Out of Stock"}
                          </button>

                        </div>
                      </div>

                    </div>
                  );
                })}

              </div>

              {/* No Products */}
              {filteredProducts.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-xl font-semibold text-gray-700">
                    No products found
                  </p>

                  <p className="text-gray-500 mt-2">
                    Try changing your search or filters.
                  </p>

                  <button
                    onClick={() => {
                      setSearch("");
                      setSort("default");
                      setPriceRange("all");
                    }}
                    className="mt-5 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold transition"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-3 mt-12">

              <button
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={safePage === 1}
                className="px-3 sm:px-5 py-2 border border-gray-200 rounded-lg bg-white disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 sm:px-4 py-2 rounded-lg ${
                    safePage === page
                      ? "bg-blue-600 text-white"
                      : "border border-gray-200 bg-white hover:bg-blue-50"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                disabled={safePage === totalPages}
                className="px-3 sm:px-5 py-2 border border-gray-200 rounded-lg bg-white disabled:opacity-40"
              >
                Next
              </button>

            </div>
          )}

        </div>
      </div>

      <Footer />
    </>
  );
}

// 404 Page
function NotFound() {
  return (
    <>
      <Navbar />

      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-7xl font-extrabold text-blue-600">
          404
        </h1>

        <h2 className="text-2xl font-bold text-gray-900 mt-4">
          Page Not Found
        </h2>

        <p className="text-gray-500 mt-2">
          Sorry, the page you are looking for does not exist.
        </p>

        <Link
          to="/"
          className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-lg font-semibold transition"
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

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />
        <Route path="/eyeglasses" element={<Home />} />
        <Route path="/sunglasses" element={<Home />} />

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

        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
