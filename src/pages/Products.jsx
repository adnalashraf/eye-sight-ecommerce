
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  addToWishlist,
  removeFromWishlist
} from "../redux/slice/wishlistSlice";

import { addToCart } from "../redux/slice/cartSlice";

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

const genderOptions = ["All", "Men", "Women", "Unisex"];
const styleOptions = ["All", "Casual", "Sport", "Classic", "Fashion", "Vintage"];

function Products() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("default");
  const [gender, setGender] = useState("All");
  const [style, setStyle] = useState("All");

  const [pagination, setPagination] = useState({
    filterKey: "",
    page: 1
  });

  const [wishlistLoading, setWishlistLoading] = useState("");
  const [cartLoading, setCartLoading] = useState("");

  const filterKey = [
    search,
    sort,
    gender,
    style
  ].join("::");

  const currentPage =
    pagination.filterKey === filterKey ? pagination.page : 1;

  const setCurrentPage = (pageOrUpdater) => {
    const nextPage =
      typeof pageOrUpdater === "function"
        ? pageOrUpdater(currentPage)
        : pageOrUpdater;

    setPagination({ filterKey, page: nextPage });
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

  const { cartItems = [] } = useSelector(
    (state) => state.cart
  );

  const { isLoggedIn, user } = useSelector(
    (state) => state.auth
  );

  // Search and filter products
  let filteredProducts = products.filter((product) => {
    const searchText = search.trim().toLowerCase();

    const searchableFields = [
      product.name,
      product.color,
      product.shape,
      product.frame,
      product.lens,
      product.gender,
      product.category
    ];

    const matchesSearch = searchableFields.some((field) =>
      String(field || "").toLowerCase().includes(searchText)
    );

    const matchesGender =
      gender === "All" || product.gender === gender;

    const matchesStyle =
      style === "All" || product.category === style;

    return matchesSearch && matchesGender && matchesStyle;
  });

  // Sort products by price
  if (sort === "low") {
    filteredProducts = [...filteredProducts].sort(
      (a, b) => Number(a.price) - Number(b.price)
    );
  } else if (sort === "high") {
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
  const handleWishlist = async (product) => {
    if (!isLoggedIn || !user?.id) {
      toast.error("Please login to use your wishlist!");

      navigate("/login", {
        state: {
          from: location,
          pendingAction: {
            type: "wishlist",
            product
          }
        }
      });

      return;
    }

    if (wishlistLoading === String(product.id)) {
      return;
    }

    const exists = wishlistItems.some(
      (item) => String(item.id) === String(product.id)
    );

    setWishlistLoading(String(product.id));

    try {
      if (exists) {
        await dispatch(
          removeFromWishlist({
            userId: user.id,
            productId: product.id
          })
        ).unwrap();

        toast.success("Removed from wishlist!");
      } else {
        await dispatch(
          addToWishlist({
            userId: user.id,
            product
          })
        ).unwrap();

        toast.success("Added to wishlist!");
      }
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error.message || "Wishlist operation failed"
      );
    } finally {
      setWishlistLoading("");
    }
  };

  // Add to cart
  const handleAddToCart = async (product) => {
    const alreadyExists = cartItems.some(
      (item) => String(item.id) === String(product.id)
    );

    if (alreadyExists) {
      navigate("/cart");
      return;
    }

    if (Number(product.stock) <= 0) {
      toast.error("Sorry, this product is out of stock!");
      return;
    }

    if (!isLoggedIn || !user?.id) {
      toast.error("Please login to add products to cart!");

      navigate("/login", {
        state: {
          from: location,
          pendingAction: {
            type: "cart",
            product,
            quantity: 1
          }
        }
      });

      return;
    }

    if (cartLoading === String(product.id)) {
      return;
    }

    setCartLoading(String(product.id));

    try {
      await dispatch(
        addToCart({
          userId: user.id,
          product,
          quantity: 1
        })
      ).unwrap();

      toast.success("Product added to cart!");
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error.message || "Failed to add product to cart"
      );
    } finally {
      setCartLoading("");
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearch("");
    setSort("default");
    setGender("All");
    setStyle("All");
    setPagination({ filterKey: "", page: 1 });
  };

  const selectClass =
    "w-full cursor-pointer rounded-xl px-4 py-3 text-sm outline-none";

  const selectStyle = {
    backgroundColor: theme.bg,
    color: theme.text,
    border: "1px solid #E5E1D6"
  };

  return (
    <>
      <Navbar />

      <main
        className="min-h-screen px-4 py-12 sm:px-6 sm:py-16 lg:px-12"
        style={{ backgroundColor: theme.bg }}
      >
        <div className="mx-auto max-w-7xl">

          {/* Page Heading */}
          <div className="mb-10 text-center sm:mb-14">
            <div className="mb-4 flex items-center justify-center gap-3">
              <span
                className="h-px w-10"
                style={{ backgroundColor: theme.gold }}
              />

              <p
                className="text-xs font-semibold uppercase tracking-[0.25em] sm:text-sm"
                style={{ color: theme.ink }}
              >
                Eye Sight Collection
              </p>

              <span
                className="h-px w-10"
                style={{ backgroundColor: theme.gold }}
              />
            </div>

            <h1
              className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl"
              style={{ color: theme.ink }}
            >
              Explore Our Collection
            </h1>

            <p
              className="mx-auto mt-4 max-w-2xl text-sm leading-7 sm:text-base"
              style={{ color: theme.muted }}
            >
              Discover our carefully selected eyewear collection,
              where timeless elegance meets everyday comfort.
            </p>
          </div>

          {/* Search and Filters */}
          <div
            className="mb-9 grid grid-cols-1 gap-3 rounded-2xl p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E5E1D6"
            }}
          >
            {/* Full Width Search */}
            <input
              type="text"
              placeholder="Search by name, shape, frame or color..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
              className="w-full rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 sm:col-span-2 lg:col-span-3"
              style={selectStyle}
            />

            {/* Gender */}
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              aria-label="Filter by gender"
              className={selectClass}
              style={selectStyle}
            >
              {genderOptions.map((option) => (
                <option key={option} value={option}>
                  {option === "All" ? "All Genders" : option}
                </option>
              ))}
            </select>

            {/* Style */}
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              aria-label="Filter by style category"
              className={selectClass}
              style={selectStyle}
            >
              {styleOptions.map((option) => (
                <option key={option} value={option}>
                  {option === "All" ? "All Styles" : option}
                </option>
              ))}
            </select>

            {/* Sorting */}
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className={selectClass}
              style={selectStyle}
            >
              <option value="default">Default Sorting</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>

          {/* Active Filter Summary */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="font-serif text-xl font-bold sm:text-2xl"
                style={{ color: theme.ink }}
              >
                {gender !== "All" ? `${gender} Collection` : "Our Products"}
                {style !== "All" ? ` - ${style}` : ""}
              </h2>

              <p
                className="mt-1 text-sm"
                style={{ color: theme.muted }}
              >
                Showing {displayedProducts.length} of{" "}
                {filteredProducts.length} products
              </p>
            </div>

            <span
              className="rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: theme.soft,
                color: theme.ink
              }}
            >
              {products.length} Premium Frames
            </span>
          </div>

          {/* Loading */}
          {loading && (
            <div className="py-20 text-center">
              <div
                className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4"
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
            <div className="py-16 text-center">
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

          {/* Product Listing */}
          {!loading && !error && (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
                {displayedProducts.map((product) => {
                  const isWishlisted = wishlistItems.some(
                    (item) =>
                      String(item.id) === String(product.id)
                  );

                  const isInCart = cartItems.some(
                    (item) =>
                      String(item.id) === String(product.id)
                  );

                  const stock = Number(product.stock) || 0;

                  return (
                    <div
                      key={product.id}
                      className="group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                      style={{
                        backgroundColor: "#FFFFFF",
                        border: "1px solid #E8E3D8"
                      }}
                    >
                      {/* Product Image */}
                      <div className="relative overflow-hidden bg-white">
                        <Link to={`/product/${product.id}`}>
                          <div className="flex h-64 w-full items-center justify-center bg-white p-4 sm:h-72">
                            <img
                              src={product.image}
                              alt={product.name || "Eyewear product"}
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src =
                                  "https://placehold.co/600x400/FFFFFF/0F3D33?text=Eye+Sight";
                              }}
                              className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                            />
                          </div>
                        </Link>

                        {/* Style Badge */}
                        <span
                          className="absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm"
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
                          disabled={wishlistLoading === String(product.id)}
                          aria-label={
                            isWishlisted
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition hover:scale-110 disabled:opacity-50"
                          style={{ backgroundColor: "#FFFFFF" }}
                        >
                          <span
                            className={`text-2xl ${
                              isWishlisted
                                ? "text-red-500"
                                : "text-gray-400"
                            }`}
                          >
                            {wishlistLoading === String(product.id)
                              ? "…"
                              : isWishlisted
                                ? "♥"
                                : "♡"}
                          </span>
                        </button>

                        {/* Out of Stock Overlay */}
                        {stock <= 0 && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                            <span className="rounded-lg bg-white px-4 py-2 font-semibold text-gray-900">
                              Out of Stock
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Product Information */}
                      <div className="flex flex-1 flex-col p-4 sm:p-5">
                        <Link to={`/product/${product.id}`}>
                          <h3
                            className="line-clamp-2 min-h-12 text-base font-bold transition sm:text-lg"
                            style={{ color: theme.ink }}
                          >
                            {product.name}
                          </h3>
                        </Link>

                        <div className="mt-2 flex flex-wrap gap-2">
                          <span
                            className="rounded-full px-3 py-1 text-xs font-semibold"
                            style={{
                              backgroundColor: theme.soft,
                              color: theme.ink
                            }}
                          >
                            {product.gender || "Unisex"}
                          </span>

                          {product.shape && (
                            <span
                              className="rounded-full px-3 py-1 text-xs"
                              style={{
                                backgroundColor: theme.bg,
                                color: theme.muted
                              }}
                            >
                              {product.shape}
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex items-center justify-between">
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
                          className="mt-1 text-xs"
                          style={{ color: theme.muted }}
                        >
                          {stock > 0
                            ? `${stock} items available`
                            : "Currently unavailable"}
                        </p>

                        <div
                          className="my-4 h-px w-full"
                          style={{ backgroundColor: "#E8E3D8" }}
                        />

                        {/* Product Actions */}
                        <div className="mt-auto space-y-2">
                          <Link
                            to={`/product/${product.id}`}
                            className="block w-full rounded-xl py-2.5 text-center font-semibold transition"
                            style={{
                              border: `1px solid ${theme.ink}`,
                              color: theme.ink
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor =
                                theme.soft;
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor =
                                "transparent";
                            }}
                          >
                            View Details
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleAddToCart(product)}
                            disabled={
                              cartLoading === String(product.id) ||
                              (stock <= 0 && !isInCart)
                            }
                            className="w-full rounded-xl py-2.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-60"
                            style={{
                              backgroundColor:
                                isInCart || stock > 0
                                  ? theme.gold
                                  : undefined,
                              color:
                                isInCart || stock > 0
                                  ? theme.deep
                                  : undefined
                            }}
                            onMouseEnter={(e) => {
                              if (isInCart || stock > 0) {
                                e.currentTarget.style.backgroundColor =
                                  theme.goldHover;
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (isInCart || stock > 0) {
                                e.currentTarget.style.backgroundColor =
                                  theme.gold;
                              }
                            }}
                          >
                            {cartLoading === String(product.id)
                              ? "Adding..."
                              : isInCart
                                ? "Go to Cart"
                                : stock > 0
                                  ? "Add to Cart"
                                  : "Out of Stock"}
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
                  className="mt-6 rounded-2xl py-16 text-center"
                  style={{ backgroundColor: "#FFFFFF" }}
                >
                  <div className="mb-4 text-5xl">⌕</div>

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
                    type="button"
                    onClick={clearFilters}
                    className="mt-5 rounded-lg px-6 py-2.5 font-semibold transition"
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
            <div className="mt-12 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                disabled={safePage === 1}
                className="rounded-lg px-3 py-2 font-medium disabled:opacity-40 sm:px-5"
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
                  type="button"
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className="rounded-lg px-3 py-2 font-semibold transition sm:px-4"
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
                type="button"
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                disabled={safePage === totalPages}
                className="rounded-lg px-3 py-2 font-medium disabled:opacity-40 sm:px-5"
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

export default Products;
