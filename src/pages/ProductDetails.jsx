
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import api from "../services/api";
import toast from "react-hot-toast";

import { addToCart } from "../redux/slice/cartSlice";

const MAX_COMMENT_LENGTH = 500;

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

function ProductDetails() {
  const { id } = useParams();

  return <ProductDetailsContent key={id} id={id} />;
}

function ProductDetailsContent({ id }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoggedIn, user } = useSelector((state) => state.auth);

  const cartItems = useSelector(
    (state) => state.cart.cartItems || []
  );

  const products = useSelector(
    (state) => state.products.products || []
  );

  const loading = useSelector((state) => state.products.loading);

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  const stock = Math.max(0, Number(product?.stock) || 0);

  const isInCart = cartItems.some(
    (item) => String(item.id) === String(id)
  );

  const [quantity, setQuantity] = useState(1);
  const [imageZoom, setImageZoom] = useState(100);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewError, setReviewError] = useState(false);

  const [reviewName, setReviewName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  const safeQuantity = stock > 0 ? Math.min(quantity, stock) : 1;

  useEffect(() => {
    let cancelled = false;

    const fetchReviews = async () => {
      setReviewsLoading(true);
      setReviewError(false);

      try {
        const response = await api.get("/reviews", {
          params: { productId: id }
        });

        if (!cancelled) {
          setReviews(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (error) {
        console.error("Failed to fetch reviews:", error);

        if (!cancelled) {
          setReviewError(true);
        }
      } finally {
        if (!cancelled) {
          setReviewsLoading(false);
        }
      }
    };

    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) =>
              total +
              Math.min(
                5,
                Math.max(0, Number(review.rating) || 0)
              ),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const averageStars = Math.round(Number(averageRating));

  const handleQuantity = (value) => {
    setQuantity((previous) => {
      const newQuantity = previous + value;

      if (newQuantity < 1 || newQuantity > stock) {
        return previous;
      }

      return newQuantity;
    });
  };

  const resetImage = () => setImageZoom(100);

  // Add to Cart
  const handleAddToCart = async () => {
    if (!product) return;

    if (stock <= 0) {
      toast.error("Sorry, this product is out of stock!");
      return;
    }

    if (!isLoggedIn || !user?.id) {
      toast.error("Please login to add products to your cart.");

      navigate("/login", {
        state: {
          from: `/product/${id}`,
          pendingAction: {
            type: "cart",
            product: {
              ...product,
              quantity: safeQuantity
            }
          }
        }
      });

      return;
    }

    if (isInCart) {
      navigate("/cart");
      return;
    }

    if (addingToCart) return;

    if (safeQuantity > stock || safeQuantity < 1) {
      toast.error("Requested quantity is not available.");
      return;
    }

    setAddingToCart(true);

    try {
      await dispatch(
        addToCart({
          userId: user.id,
          product,
          quantity: safeQuantity
        })
      ).unwrap();

      toast.success("Product added to cart!");
    } catch (error) {
      console.error("Add to cart failed:", error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to add product to cart."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  // Buy Now
  const handleBuyNow = () => {
    if (!product) return;

    if (stock <= 0) {
      toast.error("Sorry, this product is out of stock!");
      return;
    }

    if (safeQuantity < 1 || safeQuantity > stock) {
      toast.error("Requested quantity is not available.");
      return;
    }

    const directPurchase = {
      product: { ...product },
      quantity: safeQuantity
    };

    if (!isLoggedIn || !user?.id) {
      toast.error("Please login to continue with your purchase.");

      navigate("/login", {
        state: {
          from: "/checkout",
          pendingAction: {
            type: "buyNow",
            ...directPurchase
          }
        }
      });

      return;
    }

    navigate("/checkout", {
      state: { directPurchase }
    });
  };

  // Submit Review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    if (!isLoggedIn) {
      toast.error("Please login to submit a review.");

      navigate("/login", {
        state: { from: `/product/${id}` }
      });

      return;
    }

    if (submitting) return;

    const trimmedName = reviewName.trim();
    const trimmedComment = comment.trim();

    if (!trimmedName) {
      toast.error("Please enter your name.");
      return;
    }

    if (trimmedName.length > 50) {
      toast.error("Name cannot exceed 50 characters.");
      return;
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      toast.error("Please select a valid star rating.");
      return;
    }

    if (!trimmedComment) {
      toast.error("Please write your review.");
      return;
    }

    if (trimmedComment.length > MAX_COMMENT_LENGTH) {
      toast.error("Your review is too long.");
      return;
    }

    setSubmitting(true);

    try {
      const newReview = {
        productId: String(product.id),
        productName: product.name,
        name: trimmedName,
        rating,
        comment: trimmedComment,
        date: new Date().toISOString()
      };

      const response = await api.post("/reviews", newReview);

      setReviews((previous) => [...previous, response.data]);

      setReviewName("");
      setRating(0);
      setComment("");

      toast.success("Your review has been submitted successfully!");
    } catch (error) {
      console.error("Review submission failed:", error);
      toast.error("Unable to submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Loading
  if (!product && loading) {
    return (
      <div
        className="flex min-h-[70vh] flex-col items-center justify-center"
        style={{ backgroundColor: theme.bg }}
      >
        <div
          className="h-10 w-10 animate-spin rounded-full border-4"
          style={{
            borderColor: theme.soft,
            borderTopColor: theme.gold
          }}
        />

        <p className="mt-4 font-medium" style={{ color: theme.ink }}>
          Loading product...
        </p>
      </div>
    );
  }

  // Product Not Found
  if (!product) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center px-4 text-center"
        style={{ backgroundColor: theme.bg }}
      >
        <div className="text-6xl">🕶️</div>

        <h1
          className="mt-4 text-3xl font-bold"
          style={{ color: theme.ink }}
        >
          Product Not Found
        </h1>

        <p className="mt-2" style={{ color: theme.muted }}>
          Sorry, we couldn't find this sunglasses product.
        </p>

        <Link
          to="/"
          className="mt-5 rounded-lg border-2 px-6 py-3 font-semibold transition hover:bg-[#0F3D33] hover:text-white"
          style={{
            borderColor: theme.ink,
            color: theme.ink
          }}
        >
          Back to Shopping
        </Link>
      </div>
    );
  }

  return (
    <main
      className="min-h-screen"
      style={{ backgroundColor: theme.bg }}
    >
      {/* Product Section */}
      <section className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">

        {/* Breadcrumb */}
        <div
          className="mb-5 flex flex-wrap items-center gap-2 text-xs sm:text-sm"
          style={{ color: theme.muted }}
        >
          <Link to="/" style={{ color: theme.ink }}>
            Home
          </Link>

          <span>/</span>

          <Link to="/sunglasses" style={{ color: theme.ink }}>
            Sunglasses
          </Link>

          <span>/</span>

          <span className="font-medium" style={{ color: theme.text }}>
            {product.name}
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[0.95fr_1.05fr] lg:gap-7">

          {/* Product Image */}
          <div className="overflow-hidden rounded-2xl border border-[#DDE3D6] bg-white shadow-sm">

            <div className="relative flex aspect-[5/4] max-h-[460px] min-h-[280px] w-full items-center justify-center overflow-hidden bg-white p-4 sm:p-6">

              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "https://placehold.co/600x500/FFFFFF/0F3D33?text=Eye+Sight";
                  }}
                  className="h-full w-full object-contain transition-transform duration-300"
                  style={{
                    transform: `scale(${imageZoom / 100})`,
                    transformOrigin: "center center"
                  }}
                />
              ) : (
                <span className="text-8xl">🕶️</span>
              )}

              <span
                className="absolute left-4 top-4 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider shadow-sm sm:text-xs"
                style={{
                  backgroundColor: "#FFFFFF",
                  borderColor: theme.soft,
                  color: theme.ink
                }}
              >
                {product.category}
              </span>
            </div>

            {/* Compact Image Zoom */}
            <div
              className="border-t px-4 py-3 sm:px-5"
              style={{
                backgroundColor: "#FFFFFF",
                borderColor: theme.soft
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="product-image-zoom"
                  className="text-sm font-semibold"
                  style={{ color: theme.ink }}
                >
                  Image Zoom
                </label>

                <div className="flex items-center gap-3">
                  <span
                    className="text-xs font-bold"
                    style={{ color: theme.muted }}
                  >
                    {imageZoom}%
                  </span>

                  <button
                    type="button"
                    onClick={resetImage}
                    className="rounded-md border px-3 py-1 text-xs font-semibold transition hover:bg-[#F6F3EA]"
                    style={{
                      borderColor: theme.gold,
                      color: theme.ink
                    }}
                  >
                    Reset
                  </button>
                </div>
              </div>

              <input
                id="product-image-zoom"
                type="range"
                min="70"
                max="150"
                step="5"
                value={imageZoom}
                onChange={(e) =>
                  setImageZoom(Number(e.target.value))
                }
                className="mt-2 w-full cursor-pointer"
                style={{ accentColor: theme.gold }}
              />

              <div
                className="flex justify-between text-[10px]"
                style={{ color: theme.muted }}
              >
                <span>Smaller</span>
                <span>Original</span>
                <span>Larger</span>
              </div>
            </div>
          </div>

          {/* Product Information */}
          <div
            className="rounded-2xl border p-4 shadow-sm sm:p-6"
            style={{
              backgroundColor: "#FFFFFF",
              borderColor: theme.soft
            }}
          >
            <p
              className="text-xs font-bold uppercase tracking-[2px]"
              style={{ color: theme.gold }}
            >
              Eye Sight Collection
            </p>

            <h1
              className="mt-2 text-2xl font-serif font-bold leading-tight sm:text-3xl"
              style={{ color: theme.ink }}
            >
              {product.name}
            </h1>

            <p
              className="mt-2 text-sm leading-6"
              style={{ color: theme.muted }}
            >
              {product.description ||
                "Discover premium sunglasses designed for comfort, quality and everyday style."}
            </p>

            {/* Rating */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="text-lg" style={{ color: theme.gold }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star}>
                    {Number(averageRating) >= star ? "★" : "☆"}
                  </span>
                ))}
              </div>

              <span className="text-sm font-semibold" style={{ color: theme.text }}>
                {averageRating}/5
              </span>

              <span className="text-xs" style={{ color: theme.muted }}>
                ({reviews.length} reviews)
              </span>
            </div>

            {/* Price */}
            <div
              className="mt-4 flex flex-wrap items-end justify-between gap-2 border-b pb-4"
              style={{ borderColor: "#E8E3D8" }}
            >
              <div>
                <p
                  className="text-3xl font-bold"
                  style={{ color: theme.ink }}
                >
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </p>

                <p className="mt-1 text-xs" style={{ color: theme.muted }}>
                  Inclusive of all taxes
                </p>
              </div>

              <p
                className="text-xs font-semibold"
                style={{ color: stock > 0 ? "#26734D" : "#DC2626" }}
              >
                {stock > 0
                  ? stock <= 3
                    ? `Only ${stock} left`
                    : `${stock} available`
                  : "Out of stock"}
              </p>
            </div>

            {/* Specifications */}
            <div className="mt-4">
              <h2
                className="mb-3 text-base font-bold"
                style={{ color: theme.ink }}
              >
                Product Specifications
              </h2>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Brand", value: product.brand || "Eye Sight" },
                  { label: "Category", value: product.category },
                  { label: "Material", value: product.material || "Not specified" },
                  { label: "Color", value: product.color || "Not specified" }
                ].map((specification) => (
                  <div
                    key={specification.label}
                    className="rounded-lg border px-3 py-2.5"
                    style={{
                      backgroundColor: theme.bg,
                      borderColor: theme.soft
                    }}
                  >
                    <p className="text-[11px]" style={{ color: theme.muted }}>
                      {specification.label}
                    </p>

                    <p
                      className="mt-1 break-words text-sm font-semibold"
                      style={{ color: theme.ink }}
                    >
                      {specification.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold" style={{ color: theme.text }}>
                Select Quantity
              </p>

              <div
                className="inline-flex items-center overflow-hidden rounded-lg border"
                style={{ borderColor: theme.gold }}
              >
                <button
                  type="button"
                  onClick={() => handleQuantity(-1)}
                  disabled={safeQuantity <= 1 || stock <= 0}
                  aria-label="Decrease quantity"
                  className="h-9 w-10 border-r text-lg transition hover:bg-[#F6F3EA] disabled:cursor-not-allowed disabled:opacity-40"
                  style={{
                    borderColor: theme.gold,
                    color: theme.ink
                  }}
                >
                  −
                </button>

                <span
                  className="w-10 text-center text-sm font-bold"
                  style={{ color: theme.ink }}
                >
                  {safeQuantity}
                </span>

                <button
                  type="button"
                  onClick={() => handleQuantity(1)}
                  disabled={safeQuantity >= stock || stock <= 0}
                  aria-label="Increase quantity"
                  className="h-9 w-10 border-l text-lg transition hover:bg-[#F6F3EA] disabled:cursor-not-allowed disabled:opacity-40"
                  style={{
                    borderColor: theme.gold,
                    color: theme.ink
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Total Price */}
            <div
              className="mt-4 flex items-center justify-between rounded-lg border px-4 py-3"
              style={{
                backgroundColor: theme.soft,
                borderColor: theme.soft
              }}
            >
              <span className="text-sm font-semibold" style={{ color: theme.text }}>
                Total Price
              </span>

              <span className="text-xl font-bold" style={{ color: theme.ink }}>
                ₹{(
                  Number(product.price) * safeQuantity
                ).toLocaleString("en-IN")}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={stock <= 0 || addingToCart}
                className="w-full rounded-lg border-2 px-4 py-3 text-sm font-bold transition duration-200 hover:bg-[#C9A961] hover:text-[#0A2B24] disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-400"
                style={{
                  borderColor: theme.gold,
                  backgroundColor: "transparent",
                  color: theme.ink
                }}
              >
                {isInCart
                  ? "Go to Cart"
                  : addingToCart
                    ? "Adding..."
                    : stock > 0
                      ? "Add to Cart"
                      : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={stock <= 0}
                className="w-full rounded-lg border-2 px-4 py-3 text-sm font-bold transition duration-200 hover:bg-[#0F3D33] hover:text-white disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-100 disabled:text-gray-400"
                style={{
                  borderColor: theme.ink,
                  backgroundColor: "transparent",
                  color: theme.ink
                }}
              >
                {stock > 0 ? "⚡ Buy Now" : "Out of Stock"}
              </button>
            </div>

            <p
              className="mt-2 text-center text-[11px]"
              style={{ color: theme.muted }}
            >
              Buy Now takes you directly to checkout without adding this product to your cart.
            </p>

            {/* Benefits */}
            <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs font-medium">
              <div
                className="rounded-lg border px-2 py-2.5"
                style={{
                  backgroundColor: theme.bg,
                  borderColor: theme.soft,
                  color: theme.ink
                }}
              >
                ✓ Quality Eyewear
              </div>

              <div
                className="rounded-lg border px-2 py-2.5"
                style={{
                  backgroundColor: theme.bg,
                  borderColor: theme.soft,
                  color: theme.ink
                }}
              >
                ✓ Secure Shopping
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-3 sm:px-6 lg:px-8">
        <div className="mb-5">
          <p
            className="text-xs font-bold uppercase tracking-[2px]"
            style={{ color: theme.gold }}
          >
            Customer Feedback
          </p>

          <h2
            className="mt-1 text-2xl font-serif font-bold sm:text-3xl"
            style={{ color: theme.ink }}
          >
            Reviews & Ratings
          </h2>

          <p className="mt-1 text-sm" style={{ color: theme.muted }}>
            See what customers think about this product.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">

          {/* Review Form */}
          <div
            className="rounded-2xl border p-4 shadow-sm sm:p-6"
            style={{
              backgroundColor: "#FFFFFF",
              borderColor: theme.soft
            }}
          >
            <h3
              className="text-xl font-serif font-bold"
              style={{ color: theme.ink }}
            >
              Write a Review
            </h3>

            <p className="mt-1 text-sm" style={{ color: theme.muted }}>
              Share your experience with this eyewear.
            </p>

            <form onSubmit={handleReviewSubmit} className="mt-5">
              <label
                className="mb-2 block text-sm font-semibold"
                style={{ color: theme.text }}
              >
                Your Name
              </label>

              <input
                type="text"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                maxLength={50}
                placeholder="Enter your name"
                required
                className="mb-4 w-full rounded-lg border p-3 text-sm outline-none transition focus:ring-2"
                style={{
                  backgroundColor: theme.bg,
                  borderColor: theme.soft,
                  color: theme.text
                }}
              />

              <label
                className="mb-2 block text-sm font-semibold"
                style={{ color: theme.text }}
              >
                Your Rating
              </label>

              <div className="mb-4 flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} out of 5 stars`}
                    aria-pressed={rating === star}
                    onClick={() => setRating(star)}
                    className="rounded-lg border border-transparent px-1 text-2xl transition hover:scale-110"
                    style={{
                      color: rating >= star ? theme.gold : "#D1D5DB"
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>

              <label
                className="mb-2 block text-sm font-semibold"
                style={{ color: theme.text }}
              >
                Your Review
              </label>

              <textarea
                value={comment}
                onChange={(e) =>
                  setComment(e.target.value.slice(0, MAX_COMMENT_LENGTH))
                }
                placeholder="Write your experience..."
                rows={4}
                maxLength={MAX_COMMENT_LENGTH}
                required
                className="w-full resize-none rounded-lg border p-3 text-sm outline-none transition focus:ring-2"
                style={{
                  backgroundColor: theme.bg,
                  borderColor: theme.soft,
                  color: theme.text
                }}
              />

              <p
                className="mt-1 text-right text-xs"
                style={{ color: theme.muted }}
              >
                {comment.length}/{MAX_COMMENT_LENGTH} characters
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="mt-4 w-full rounded-lg border-2 py-3 text-sm font-semibold transition hover:bg-[#0F3D33] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                style={{
                  borderColor: theme.ink,
                  backgroundColor: "transparent",
                  color: theme.ink
                }}
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>

          {/* Reviews List */}
          <div
            className="rounded-2xl border p-4 shadow-sm sm:p-6"
            style={{
              backgroundColor: "#FFFFFF",
              borderColor: theme.soft
            }}
          >
            <h3
              className="text-xl font-serif font-bold"
              style={{ color: theme.ink }}
            >
              Customer Reviews
            </h3>

            <div
              className="mt-4 rounded-xl border p-4"
              style={{
                backgroundColor: theme.soft,
                borderColor: theme.soft
              }}
            >
              <p className="text-3xl font-bold" style={{ color: theme.ink }}>
                {averageRating}/5
              </p>

              <div className="mt-1 text-xl" style={{ color: theme.gold }}>
                {"★".repeat(averageStars)}
                {"☆".repeat(5 - averageStars)}
              </div>

              <p className="mt-1 text-xs" style={{ color: theme.muted }}>
                Based on {reviews.length} customer reviews
              </p>
            </div>

            <div className="mt-5 space-y-4">
              {reviewsLoading && (
                <p
                  className="py-6 text-center text-sm"
                  style={{ color: theme.muted }}
                >
                  Loading customer reviews...
                </p>
              )}

              {!reviewsLoading && reviewError && (
                <p
                  className="py-6 text-center text-sm"
                  style={{ color: "#B91C1C" }}
                >
                  Unable to load reviews. Please try again later.
                </p>
              )}

              {!reviewsLoading && !reviewError && reviews.length === 0 && (
                <div className="py-7 text-center">
                  <p className="text-4xl">💬</p>

                  <p
                    className="mt-2 font-semibold"
                    style={{ color: theme.ink }}
                  >
                    No Reviews Yet
                  </p>

                  <p className="mt-1 text-sm" style={{ color: theme.muted }}>
                    Be the first to review this product.
                  </p>
                </div>
              )}

              {!reviewsLoading &&
                !reviewError &&
                reviews.map((review) => {
                  const reviewRating = Math.min(
                    5,
                    Math.max(0, Number(review.rating) || 0)
                  );

                  return (
                    <div
                      key={review.id}
                      className="border-b pb-4 last:border-0 last:pb-0"
                      style={{ borderColor: "#E8E3D8" }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4
                            className="text-sm font-bold"
                            style={{ color: theme.ink }}
                          >
                            {review.name}
                          </h4>

                          <p
                            className="mt-1 text-sm"
                            style={{ color: theme.gold }}
                          >
                            {"★".repeat(reviewRating)}
                            {"☆".repeat(5 - reviewRating)}
                          </p>
                        </div>

                        <span
                          className="shrink-0 text-[11px]"
                          style={{ color: theme.muted }}
                        >
                          {review.date
                            ? new Date(review.date).toLocaleDateString("en-IN")
                            : ""}
                        </span>
                      </div>

                      <p
                        className="mt-2 break-words text-sm leading-6"
                        style={{ color: theme.muted }}
                      >
                        {review.comment}
                      </p>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ProductDetails;
