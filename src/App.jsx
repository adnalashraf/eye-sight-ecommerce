
import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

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

const theme = {
  ink: "#0F3D33",
  deep: "#0A2B24",
  gold: "#C9A961",
  goldHover: "#D8BC78",
  bg: "#F6F3EA",
  text: "#17201D",
  muted: "#4A5A54",
  soft: "#DDE3D6"
};

function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [priceRange, setPriceRange] = useState("all");

  const [pagination, setPagination] = useState({
    filterKey: "",
    page: 1
  });

  const filterKey = [
    search,
    location.pathname,
    priceRange,
    sort
  ].join("::");

  const currentPage =
    pagination.filterKey === filterKey
      ? pagination.page
      : 1;

  const setCurrentPage = (pageOrUpdater) => {
    const nextPage =
      typeof pageOrUpdater === "function"
        ? pageOrUpdater(currentPage)
        : pageOrUpdater;

    setPagination({
      filterKey,
      page: nextPage
    });
  };

  const productsPerPage = 8;

  const {
    products = [],
    loading,
    error
  } = useSelector((state) => state.products);

  const { wishlistItems = [] } = useSelector(
    (state) => state.wishlist
  );

  // Check login status
  const { isLoggedIn } = useSelector(
    (state) => state.auth
  );

  const category =
    location.pathname === "/eyeglasses"
      ? "Eyeglasses"
      : location.pathname === "/sunglasses"
      ? "Sunglasses"
      : "All";

  // Search, category and price filtering
  let filteredProducts = products.filter((product) => {
    const productName = String(
      product.name || ""
    ).toLowerCase();

    const matchesSearch = productName.includes(
      search.trim().toLowerCase()
    );

    const matchesCategory =
      category === "All" ||
      product.category === category;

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

    return (
      matchesSearch &&
      matchesCategory &&
      matchesPrice
    );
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

  const startIndex =
    (safePage - 1) * productsPerPage;

  const displayedProducts = filteredProducts.slice(
    startIndex,
    startIndex + productsPerPage
  );

  // Wishlist with toast notifications
  const handleWishlist = (product) => {
    const exists = wishlistItems.some(
      (item) => item.id === product.id
    );

    if (exists) {
      dispatch(removeFromWishlist(product.id));
      toast.success("Removed from wishlist!");
    } else {
      dispatch(addToWishlist(product));
      toast.success("Added to wishlist!");
    }
  };

  // Add to Cart - Login Required
  const handleAddToCart = (product) => {
    // Check whether the user is logged in
    if (!isLoggedIn) {
      toast.error("Please login to add products to cart!");
      navigate("/login");
      return;
    }

    // Check product stock
    if (Number(product.stock) <= 0) {
      toast.error(
        "Sorry, this product is out of stock!"
      );
      return;
    }

    dispatch(
      addToCart({
        ...product,
        quantity: 1
      })
    );

    toast.success("Product added to cart!");
  };

  return (
    <>
      <Navbar />

      {category === "All" && <Hero />}

      <main
        className="min-h-screen px-4 sm:px-6 lg:px-12 py-12 sm:py-16"
        style={{ backgroundColor: theme.bg }}
      >
        <div className="max-w-7xl mx-auto">

          {/* Collection Heading */}
          <div className="text-center mb-10 sm:mb-14">

            <div className="flex items-center justify-center gap-3 mb-4">
              <span
                className="w-10 h-px"
                style={{ backgroundColor: theme.gold }}
              />

              <p
                className="text-xs sm:text-sm font-semibold uppercase tracking-[0.25em]"
                style={{ color: theme.ink }}
              >
                Eye Sight Collection
              </p>

              <span
                className="w-10 h-px"
                style={{ backgroundColor: theme.gold }}
              />
            </div>

            <h1
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold"
              style={{ color: theme.ink }}
            >
              {category === "All"
                ? "Discover Your Perfect Look"
                : category}
            </h1>

            <p
              className="mt-4 max-w-2xl mx-auto text-sm sm:text-base leading-7"
              style={{ color: theme.muted }}
            >
              Explore our carefully selected eyewear collection,
              where timeless elegance meets everyday comfort.
            </p>

          </div>

          {/* Search and Filters */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl mb-9"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E5E1D6"
            }}
          >

            <input
              type="text"
              placeholder="Search eyewear..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
              className="w-full px-4 py-3 rounded-xl outline-none text-sm transition focus:ring-2"
              style={{
                backgroundColor: theme.bg,
                color: theme.text,
                border: "1px solid #E5E1D6"
              }}
            />

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="w-full px-4 py-3 rounded-xl outline-none text-sm cursor-pointer"
              style={{
                backgroundColor: theme.bg,
                color: theme.text,
                border: "1px solid #E5E1D6"
              }}
            >
              <option value="default">Default Sorting</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>

            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              aria-label="Filter by price"
              className="w-full px-4 py-3 rounded-xl outline-none text-sm cursor-pointer"
              style={{
                backgroundColor: theme.bg,
                color: theme.text,
                border: "1px solid #E5E1D6"
              }}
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
            <div className="text-center py-20">
              <div
                className="w-10 h-10 border-4 rounded-full animate-spin mx-auto mb-4"
                style={{
                  borderColor: theme.soft,
                  borderTopColor: theme.gold
                }}
              />

              <p
                className="text-lg font-medium"
                style={{ color: theme.ink }}
              >
                Loading our collection...
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="text-center py-16">
              <h2
                className="text-xl font-semibold"
                style={{ color: "#B91C1C" }}
              >
                Failed to fetch products.
              </h2>

              <p
                className="mt-2"
                style={{ color: theme.muted }}
              >
                Please check whether JSON Server is running.
              </p>
            </div>
          )}

          {/* Products */}
          {!loading && !error && (
            <>
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">

                <div>
                  <h2
                    className="text-xl sm:text-2xl font-serif font-bold"
                    style={{ color: theme.ink }}
                  >
                    {category === "All"
                      ? "Our Products"
                      : `${category} Collection`}
                  </h2>

                  <p
                    className="text-sm mt-1"
                    style={{ color: theme.muted }}
                  >
                    Showing {displayedProducts.length} of{" "}
                    {filteredProducts.length} products
                  </p>
                </div>

                <span
                  className="text-xs font-semibold uppercase tracking-wider px-4 py-2 rounded-full"
                  style={{
                    backgroundColor: theme.soft,
                    color: theme.ink
                  }}
                >
                  Premium Eyewear
                </span>

              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">

                {displayedProducts.map((product) => {
                  const isWishlisted = wishlistItems.some(
                    (item) => item.id === product.id
                  );

                  const stock = Number(product.stock) || 0;

                  return (
                    <div
                      key={product.id}
                      className="group rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                      style={{
                        backgroundColor: "#FFFFFF",
                        border: "1px solid #E8E3D8"
                      }}
                    >

                      {/* Product Image */}
                      <div
                        className="relative overflow-hidden"
                        style={{ backgroundColor: theme.soft }}
                      >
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

                        {/* Category */}
                        <span
                          className="absolute top-3 left-3 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm"
                          style={{
                            backgroundColor: theme.bg,
                            color: theme.ink
                          }}
                        >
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
                          className="absolute top-3 right-3 w-10 h-10 rounded-full shadow-md flex items-center justify-center hover:scale-110 transition"
                          style={{
                            backgroundColor: "#FFFFFF"
                          }}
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

                        {/* Out of Stock */}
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
                          <h3
                            className="text-base sm:text-lg font-bold line-clamp-2 min-h-12 transition"
                            style={{ color: theme.ink }}
                          >
                            {product.name}
                          </h3>
                        </Link>

                        <div className="flex justify-between items-center mt-3">

                          <p
                            className="text-xl font-bold"
                            style={{ color: theme.ink }}
                          >
                            ₹{Number(product.price).toLocaleString("en-IN")}
                          </p>

                          <p
                            className="text-xs font-semibold"
                            style={{
                              color: stock > 0 ? "#26734D" : "#DC2626"
                            }}
                          >
                            {stock > 0 ? "In Stock" : "Unavailable"}
                          </p>

                        </div>

                        <p
                          className="text-xs mt-1"
                          style={{ color: theme.muted }}
                        >
                          {stock > 0
                            ? `${stock} items available`
                            : "Currently unavailable"}
                        </p>

                        <div
                          className="w-full h-px my-4"
                          style={{ backgroundColor: "#E8E3D8" }}
                        />

                        {/* Buttons */}
                        <div className="mt-auto space-y-2">

                          <Link
                            to={`/product/${product.id}`}
                            className="block w-full text-center font-semibold py-2.5 rounded-xl transition"
                            style={{
                              border: `1px solid ${theme.ink}`,
                              color: theme.ink
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = theme.soft;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}
                          >
                            View Details
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            disabled={stock <= 0}
                            className="w-full font-semibold py-2.5 rounded-xl transition disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
                            style={{
                              backgroundColor:
                                stock > 0 ? theme.gold : undefined,
                              color: stock > 0 ? theme.deep : undefined
                            }}
                            onMouseEnter={(e) => {
                              if (stock > 0) {
                                e.currentTarget.style.backgroundColor =
                                  theme.goldHover;
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (stock > 0) {
                                e.currentTarget.style.backgroundColor =
                                  theme.gold;
                              }
                            }}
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
                <div
                  className="text-center py-16 rounded-2xl mt-6"
                  style={{ backgroundColor: "#FFFFFF" }}
                >
                  <div className="text-5xl mb-4">⌕</div>

                  <h2
                    className="text-xl font-semibold"
                    style={{ color: theme.ink }}
                  >
                    No products found
                  </h2>

                  <p
                    className="mt-2"
                    style={{ color: theme.muted }}
                  >
                    Try changing your search or filters.
                  </p>

                  <button
                    onClick={() => {
                      setSearch("");
                      setSort("default");
                      setPriceRange("all");
                    }}
                    className="mt-5 px-6 py-2.5 rounded-lg font-semibold transition"
                    style={{
                      backgroundColor: theme.gold,
                      color: theme.deep
                    }}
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
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                disabled={safePage === 1}
                className="px-3 sm:px-5 py-2 rounded-lg font-medium disabled:opacity-40"
                style={{
                  backgroundColor: "#FFFFFF",
                  color: theme.ink,
                  border: "1px solid #E5E1D6"
                }}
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
                  className="px-3 sm:px-4 py-2 rounded-lg font-semibold transition"
                  style={{
                    backgroundColor:
                      safePage === page ? theme.ink : "#FFFFFF",
                    color:
                      safePage === page ? "#FFFFFF" : theme.ink,
                    border:
                      safePage === page
                        ? `1px solid ${theme.ink}`
                        : "1px solid #E5E1D6"
                  }}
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
                className="px-3 sm:px-5 py-2 rounded-lg font-medium disabled:opacity-40"
                style={{
                  backgroundColor: "#FFFFFF",
                  color: theme.ink,
                  border: "1px solid #E5E1D6"
                }}
              >
                Next
              </button>

            </div>
          )}

        </div>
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
        className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4"
        style={{ backgroundColor: theme.bg }}
      >
        <h1
          className="text-7xl font-extrabold"
          style={{ color: theme.ink }}
        >
          404
        </h1>

        <h2
          className="text-2xl font-bold mt-4"
          style={{ color: theme.text }}
        >
          Page Not Found
        </h2>

        <p className="mt-2" style={{ color: theme.muted }}>
          Sorry, the page you are looking for does not exist.
        </p>

        <Link
          to="/"
          className="mt-6 px-7 py-3 rounded-lg font-semibold transition"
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

        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />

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
