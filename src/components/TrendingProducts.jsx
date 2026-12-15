
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { addToCart } from "../redux/slice/cartSlice";

import {
  fetchWishlist,
  addToWishlist,
  removeFromWishlist,
  setWishlistItems
} from "../redux/slice/wishlistSlice";

function TrendingProducts() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { products = [], loading } = useSelector(
    (state) => state.products
  );

  const { user } = useSelector((state) => state.auth);

  const { wishlistItems = [] } = useSelector(
    (state) => state.wishlist
  );

  const cartItems = useSelector(
    (state) => state.cart.cartItems || []
  );

  const [addingProductId, setAddingProductId] = useState(null);
  const [wishlistLoadingId, setWishlistLoadingId] = useState(null);

  // Fetch wishlist whenever the logged-in user changes
  useEffect(() => {
    if (user?.id) {
      dispatch(fetchWishlist(user.id));
    } else {
      dispatch(setWishlistItems([]));
    }
  }, [dispatch, user?.id]);

  const trendingProducts = products
    .filter((product) => product.isTrending)
    .slice(0, 6);

  // Toggle Wishlist
  const handleWishlist = async (product) => {
    if (!user?.id) {
      toast.error("Please log in to use your wishlist.");
      navigate("/login");
      return;
    }

    if (wishlistLoadingId !== null) return;

    const isWishlisted = wishlistItems.some(
      (item) => String(item.id) === String(product.id)
    );

    setWishlistLoadingId(String(product.id));

    try {
      if (isWishlisted) {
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
      console.error("Wishlist operation failed:", error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to update wishlist."
      );
    } finally {
      setWishlistLoadingId(null);
    }
  };

  // Add to Cart
  const handleAddToCart = async (product) => {
    if (!user?.id) {
      toast.error("Please log in to add products to your cart.");

      navigate("/login", {
        state: {
          from: "/",
          pendingAction: {
            type: "cart",
            product: {
              ...product,
              quantity: 1
            }
          }
        }
      });

      return;
    }

    if (Number(product.stock) <= 0) {
      toast.error("This product is currently out of stock.");
      return;
    }

    const isInCart = cartItems.some(
      (item) => String(item.id) === String(product.id)
    );

    if (isInCart) {
      navigate("/cart");
      return;
    }

    if (addingProductId !== null) return;

    setAddingProductId(String(product.id));

    try {
      await dispatch(
        addToCart({
          userId: user.id,
          product,
          quantity: 1
        })
      ).unwrap();

      toast.success(`${product.name} added to cart!`);
    } catch (error) {
      console.error("Trending product add to cart failed:", error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to add product to cart."
      );
    } finally {
      setAddingProductId(null);
    }
  };

  if (loading || trendingProducts.length === 0) {
    return null;
  }

  return (
    <section className="bg-white px-4 py-16 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-9 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#C9A961]">
              Customer favourites
            </p>

            <h2 className="text-3xl font-bold text-[#0F3D33] sm:text-4xl">
              Trending Sunglasses
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-[#4A5A54] sm:text-base">
              Explore the styles everyone is looking at right now.
            </p>
          </div>

          <Link
            to="/sunglasses"
            className="inline-flex w-fit items-center rounded-lg border border-[#0F3D33] px-5 py-2.5 text-sm font-semibold text-[#0F3D33] transition hover:bg-[#0F3D33] hover:text-white"
          >
            View all sunglasses →
          </Link>
        </div>

        {/* Trending Product Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">

          {trendingProducts.map((product) => {
            const productId = String(product.id);

            const isAdding = addingProductId === productId;

            const isWishlistLoading =
              wishlistLoadingId === productId;

            const isOutOfStock =
              Number(product.stock) <= 0;

            const isWishlisted = wishlistItems.some(
              (item) => String(item.id) === productId
            );

            const isInCart = cartItems.some(
              (item) => String(item.id) === productId
            );

            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#DDE3D6] bg-[#F6F3EA] transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >

                {/* Product Image */}
                <div className="relative">

                  <Link
                    to={`/product/${product.id}`}
                    className="block"
                  >
                    <div className="relative flex h-48 items-center justify-center overflow-hidden bg-white p-4">

                      <img
                        src={product.image || "/images/hero-banner.jpg"}
                        alt={product.name}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src =
                            "https://placehold.co/600x400/FFFFFF/0F3D33?text=Eye+Sight";
                        }}
                        className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                      />

                      <span className="absolute left-3 top-3 rounded-full bg-[#C9A961] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0A2B24]">
                        Trending
                      </span>

                    </div>
                  </Link>

                  {/* Wishlist Heart Icon */}
                  <button
                    type="button"
                    onClick={() => handleWishlist(product)}
                    disabled={isWishlistLoading}
                    aria-label={
                      isWishlisted
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                    className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 disabled:cursor-wait disabled:opacity-60"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill={isWishlisted ? "#DC2626" : "none"}
                      stroke={isWishlisted ? "#DC2626" : "#0F3D33"}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-5 w-5"
                    >
                      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                    </svg>
                  </button>

                </div>

                {/* Product Information */}
                <div className="flex flex-1 flex-col p-4">

                  <Link to={`/product/${product.id}`}>
                    <h3 className="line-clamp-2 min-h-10 font-bold text-[#0F3D33] transition hover:text-[#C9A961]">
                      {product.name}
                    </h3>
                  </Link>

                  <div className="mt-3 flex items-center justify-between gap-2">

                    <p className="text-lg font-bold text-[#0F3D33]">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </p>

                    <span
                      className={`text-xs font-medium ${
                        isOutOfStock
                          ? "text-red-500"
                          : "text-[#0F3D33]"
                      }`}
                    >
                      {isOutOfStock ? "Sold out" : "In stock"}
                    </span>

                  </div>

                  {/* Action Buttons */}
                  <div className="mt-auto space-y-2 pt-5">

                    {/* First: View Details */}
                    <Link
                      to={`/product/${product.id}`}
                      className="block w-full rounded-lg border border-[#0F3D33] px-3 py-2.5 text-center text-sm font-semibold text-[#0F3D33] transition hover:bg-[#DDE3D6]"
                    >
                      View Details
                    </Link>

                    {/* Second: Add to Cart / Go to Cart */}
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      disabled={isOutOfStock || isAdding}
                      className={`w-full rounded-lg border-2 px-3 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-300 disabled:text-slate-600 ${
                        isInCart
                          ? "border-[#C9A961] bg-[#C9A961] text-[#0A2B24] hover:bg-[#D8BC78]"
                          : "border-[#0F3D33] bg-[#0F3D33] text-white hover:border-[#C9A961] hover:bg-[#C9A961] hover:text-[#0A2B24]"
                      }`}
                    >
                      {isOutOfStock
                        ? "Out of Stock"
                        : isAdding
                          ? "Adding..."
                          : isInCart
                            ? "Go to Cart →"
                            : "Add to Cart"}
                    </button>

                  </div>
                </div>
              </article>
            );
          })}

        </div>
      </div>
    </section>
  );
}

export default TrendingProducts;
