
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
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

// Wrapper: changing product ID remounts the content,
// automatically resetting all product-specific state.
function ProductDetails() {
  const { id } = useParams();

  return <ProductDetailsContent key={id} id={id} />;
}

function ProductDetailsContent({ id }) {
  const dispatch = useDispatch();

  const products = useSelector(
    (state) => state.products.products || []
  );

  const loading = useSelector(
    (state) => state.products.loading
  );

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  const stock = Math.max(0, Number(product?.stock) || 0);

  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewError, setReviewError] = useState(false);

  const [reviewName, setReviewName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);

  // Quantity is always limited to available stock.
  const safeQuantity =
    stock > 0 ? Math.min(quantity, stock) : 1;

  // Fetch reviews from JSON Server
  useEffect(() => {
    let cancelled = false;

    const fetchReviews = async () => {
      try {
        const response = await api.get("/reviews", {
          params: { productId: id }
        });

        if (!cancelled) {
          setReviews(
            Array.isArray(response.data) ? response.data : []
          );
          setReviewError(false);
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

  // Quantity
  const handleQuantity = (value) => {
    setQuantity((previous) => {
      const newQuantity = previous + value;

      if (newQuantity < 1 || newQuantity > stock) {
        return previous;
      }

      return newQuantity;
    });
  };

  // Add to Cart
  const handleAddToCart = () => {
    if (stock <= 0) {
      toast.error("Sorry, this product is out of stock!");
      return;
    }

    if (safeQuantity > stock || safeQuantity < 1) {
      toast.error("Requested quantity is not available.");
      return;
    }

    dispatch(
      addToCart({
        ...product,
        quantity: safeQuantity
      })
    );

    toast.success("Product added to cart!");
  };

  // Submit Review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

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

      setReviews((previousReviews) => [
        ...previousReviews,
        response.data
      ]);

      setReviewName("");
      setRating(0);
      setComment("");

      toast.success("Your review has been submitted successfully!");
    } catch (error) {
      console.error("Review submission failed:", error);

      toast.error(
        "Unable to submit your review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Loading
  if (!product && loading) {
    return (
      <div
        className="min-h-[70vh] flex flex-col items-center justify-center"
        style={{ backgroundColor: theme.bg }}
      >
        <div
          className="w-10 h-10 rounded-full border-4 animate-spin"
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
        <div className="text-6xl">👓</div>

        <h1
          className="mt-5 text-3xl font-bold"
          style={{ color: theme.ink }}
        >
          Product Not Found
        </h1>

        <p className="mt-3" style={{ color: theme.muted }}>
          Sorry, we couldn't find this eyewear product.
        </p>

        <Link
          to="/"
          className="mt-6 rounded-lg px-7 py-3 font-semibold transition"
          style={{
            backgroundColor: theme.gold,
            color: theme.deep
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
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-12 lg:py-12">

        {/* Breadcrumb */}
        <div
          className="mb-7 flex flex-wrap items-center gap-2 text-sm"
          style={{ color: theme.muted }}
        >
          <Link
            to="/"
            className="transition hover:underline"
            style={{ color: theme.ink }}
          >
            Home
          </Link>

          <span>/</span>

          <Link
            to={
              product.category === "Sunglasses"
                ? "/sunglasses"
                : "/eyeglasses"
            }
            className="transition hover:underline"
            style={{ color: theme.ink }}
          >
            {product.category}
          </Link>

          <span>/</span>

          <span className="font-medium" style={{ color: theme.text }}>
            {product.name}
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">

          {/* Product Image */}
          <div
            className="overflow-hidden rounded-3xl shadow-sm"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E8E3D8"
            }}
          >
            <div
              className="relative flex min-h-80 items-center justify-center sm:min-h-[450px] lg:min-h-[550px]"
              style={{ backgroundColor: theme.soft }}
            >
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src =
                      "https://placehold.co/600x500/DDE3D6/0F3D33?text=Eye+Sight";
                  }}
                  className="h-80 w-full object-cover sm:h-[450px] lg:h-[550px]"
                />
              ) : (
                <span className="text-8xl">👓</span>
              )}

              <span
                className="absolute left-5 top-5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider shadow-sm"
                style={{
                  backgroundColor: theme.bg,
                  color: theme.ink
                }}
              >
                {product.category}
              </span>
            </div>
          </div>

          {/* Product Information */}
          <div
            className="rounded-3xl p-5 shadow-sm sm:p-8"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E8E3D8"
            }}
          >
            <p
              className="text-sm font-semibold uppercase tracking-[3px]"
              style={{ color: theme.gold }}
            >
              Eye Sight Collection
            </p>

            <h1
              className="mt-4 text-3xl font-serif font-bold leading-tight sm:text-4xl"
              style={{ color: theme.ink }}
            >
              {product.name}
            </h1>

            <p
              className="mt-4 text-sm leading-7 sm:text-base"
              style={{ color: theme.muted }}
            >
              {product.description ||
                "Discover premium eyewear designed for comfort, quality and everyday style."}
            </p>

            {/* Rating */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <div
                className="text-xl"
                style={{ color: theme.gold }}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star}>
                    {Number(averageRating) >= star ? "★" : "☆"}
                  </span>
                ))}
              </div>

              <span className="font-semibold" style={{ color: theme.text }}>
                {averageRating}/5
              </span>

              <span className="text-sm" style={{ color: theme.muted }}>
                ({reviews.length} reviews)
              </span>
            </div>

            {/* Price */}
            <div
              className="mt-7 border-b pb-6"
              style={{ borderColor: "#E8E3D8" }}
            >
              <p
                className="text-4xl font-bold"
                style={{ color: theme.ink }}
              >
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>

              <p className="mt-2 text-sm" style={{ color: theme.muted }}>
                Inclusive of all taxes
              </p>
            </div>

            {/* Specifications */}
            <div className="mt-7">
              <h2
                className="mb-4 text-lg font-bold"
                style={{ color: theme.ink }}
              >
                Product Specifications
              </h2>

              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    label: "Brand",
                    value: product.brand || "Eye Sight"
                  },
                  {
                    label: "Category",
                    value: product.category
                  },
                  {
                    label: "Material",
                    value: product.material || "Not specified"
                  },
                  {
                    label: "Color",
                    value: product.color || "Not specified"
                  }
                ].map((specification) => (
                  <div
                    key={specification.label}
                    className="rounded-xl p-4"
                    style={{ backgroundColor: theme.bg }}
                  >
                    <p className="text-xs" style={{ color: theme.muted }}>
                      {specification.label}
                    </p>

                    <p
                      className="mt-2 font-semibold"
                      style={{ color: theme.ink }}
                    >
                      {specification.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Stock */}
            <div className="mt-7">
              <p
                className="text-sm font-semibold"
                style={{
                  color: stock > 0 ? "#26734D" : "#DC2626"
                }}
              >
                {stock > 0
                  ? stock <= 3
                    ? `Only ${stock} items left`
                    : `${stock} items available`
                  : "Currently out of stock"}
              </p>
            </div>

            {/* Quantity */}
            <div className="mt-6">
              <p
                className="mb-3 font-semibold"
                style={{ color: theme.text }}
              >
                Select Quantity
              </p>

              <div
                className="inline-flex items-center overflow-hidden rounded-xl"
                style={{ border: "1px solid #DED9CE" }}
              >
                <button
                  type="button"
                  onClick={() => handleQuantity(-1)}
                  disabled={safeQuantity <= 1}
                  aria-label="Decrease quantity"
                  className="h-11 w-12 text-xl transition disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ color: theme.ink }}
                >
                  −
                </button>

                <span
                  className="w-12 text-center font-bold"
                  style={{ color: theme.ink }}
                >
                  {safeQuantity}
                </span>

                <button
                  type="button"
                  onClick={() => handleQuantity(1)}
                  disabled={safeQuantity >= stock || stock <= 0}
                  aria-label="Increase quantity"
                  className="h-11 w-12 text-xl transition disabled:cursor-not-allowed disabled:opacity-40"
                  style={{ color: theme.ink }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Total Price */}
            <div
              className="mt-6 flex items-center justify-between rounded-xl p-5"
              style={{ backgroundColor: theme.soft }}
            >
              <span className="font-medium" style={{ color: theme.text }}>
                Total Price
              </span>

              <span
                className="text-2xl font-bold"
                style={{ color: theme.ink }}
              >
                ₹{(Number(product.price) * safeQuantity).toLocaleString("en-IN")}
              </span>
            </div>

            {/* Add to Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={stock <= 0}
              className="mt-6 w-full rounded-xl py-4 font-bold shadow-sm transition duration-300 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
              style={{
                backgroundColor: stock > 0 ? theme.gold : undefined,
                color: stock > 0 ? theme.deep : undefined
              }}
              onMouseEnter={(e) => {
                if (stock > 0) {
                  e.currentTarget.style.backgroundColor = theme.goldHover;
                }
              }}
              onMouseLeave={(e) => {
                if (stock > 0) {
                  e.currentTarget.style.backgroundColor = theme.gold;
                }
              }}
            >
              {stock > 0 ? "Add to Cart" : "Out of Stock"}
            </button>

            {/* Benefits */}
            <div className="mt-5 grid grid-cols-2 gap-3 text-center text-xs font-medium">
              <div
                className="rounded-lg p-3"
                style={{
                  backgroundColor: theme.bg,
                  color: theme.ink
                }}
              >
                ✓ Quality Eyewear
              </div>

              <div
                className="rounded-lg p-3"
                style={{
                  backgroundColor: theme.bg,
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
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-12">

        <div className="mb-8">
          <p
            className="text-sm font-semibold uppercase tracking-[3px]"
            style={{ color: theme.gold }}
          >
            Customer Feedback
          </p>

          <h2
            className="mt-2 text-3xl font-serif font-bold"
            style={{ color: theme.ink }}
          >
            Reviews & Ratings
          </h2>

          <p className="mt-2 text-sm" style={{ color: theme.muted }}>
            See what customers think about this product.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

          {/* Review Form */}
          <div
            className="rounded-2xl p-5 shadow-sm sm:p-8"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E8E3D8"
            }}
          >
            <h3
              className="text-2xl font-serif font-bold"
              style={{ color: theme.ink }}
            >
              Write a Review
            </h3>

            <p className="mt-2 text-sm" style={{ color: theme.muted }}>
              Share your experience with this eyewear.
            </p>

            <form onSubmit={handleReviewSubmit} className="mt-7">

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
                className="mb-5 w-full rounded-xl p-3.5 outline-none transition focus:ring-2"
                style={{
                  backgroundColor: theme.bg,
                  border: "1px solid #E5E1D6",
                  color: theme.text
                }}
              />

              <label
                className="mb-3 block text-sm font-semibold"
                style={{ color: theme.text }}
              >
                Your Rating
              </label>

              <div className="mb-6 flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} out of 5 stars`}
                    aria-pressed={rating === star}
                    onClick={() => setRating(star)}
                    className="text-3xl transition hover:scale-110"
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
                  setComment(
                    e.target.value.slice(0, MAX_COMMENT_LENGTH)
                  )
                }
                placeholder="Write your experience..."
                rows={5}
                maxLength={MAX_COMMENT_LENGTH}
                required
                className="w-full resize-none rounded-xl p-3.5 outline-none transition focus:ring-2"
                style={{
                  backgroundColor: theme.bg,
                  border: "1px solid #E5E1D6",
                  color: theme.text
                }}
              />

              <p
                className="mt-2 text-right text-xs"
                style={{ color: theme.muted }}
              >
                {comment.length}/{MAX_COMMENT_LENGTH} characters
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 w-full rounded-xl py-3.5 font-semibold transition disabled:cursor-not-allowed disabled:bg-gray-300"
                style={{
                  backgroundColor: theme.ink,
                  color: "#FFFFFF"
                }}
                onMouseEnter={(e) => {
                  if (!submitting) {
                    e.currentTarget.style.backgroundColor = theme.deep;
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = theme.ink;
                }}
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>

          {/* Reviews List */}
          <div
            className="rounded-2xl p-5 shadow-sm sm:p-8"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E8E3D8"
            }}
          >
            <h3
              className="text-2xl font-serif font-bold"
              style={{ color: theme.ink }}
            >
              Customer Reviews
            </h3>

            {/* Average Rating */}
            <div
              className="mt-6 rounded-2xl p-6"
              style={{ backgroundColor: theme.soft }}
            >
              <p
                className="text-4xl font-bold"
                style={{ color: theme.ink }}
              >
                {averageRating}/5
              </p>

              <div
                className="mt-2 text-2xl"
                style={{ color: theme.gold }}
              >
                {"★".repeat(averageStars)}
                {"☆".repeat(5 - averageStars)}
              </div>

              <p className="mt-2 text-sm" style={{ color: theme.muted }}>
                Based on {reviews.length} customer reviews
              </p>
            </div>

            {/* Review Items */}
            <div className="mt-7 space-y-5">

              {reviewsLoading && (
                <p
                  className="py-8 text-center text-sm"
                  style={{ color: theme.muted }}
                >
                  Loading customer reviews...
                </p>
              )}

              {!reviewsLoading && reviewError && (
                <p
                  className="py-8 text-center text-sm"
                  style={{ color: "#B91C1C" }}
                >
                  Unable to load reviews. Please try again later.
                </p>
              )}

              {!reviewsLoading && !reviewError && reviews.length === 0 && (
                <div className="py-10 text-center">
                  <p className="text-4xl">💬</p>

                  <p
                    className="mt-3 font-semibold"
                    style={{ color: theme.ink }}
                  >
                    No Reviews Yet
                  </p>

                  <p className="mt-2 text-sm" style={{ color: theme.muted }}>
                    Be the first to review this product.
                  </p>
                </div>
              )}

              {!reviewsLoading && !reviewError && reviews.map((review) => {
                const reviewRating = Math.min(
                  5,
                  Math.max(0, Number(review.rating) || 0)
                );

                return (
                  <div
                    key={review.id}
                    className="border-b pb-5 last:border-0"
                    style={{ borderColor: "#E8E3D8" }}
                  >
                    <div className="flex items-start justify-between gap-3">

                      <div>
                        <h4
                          className="font-bold"
                          style={{ color: theme.ink }}
                        >
                          {review.name}
                        </h4>

                        <p
                          className="mt-1"
                          style={{ color: theme.gold }}
                        >
                          {"★".repeat(reviewRating)}
                          {"☆".repeat(5 - reviewRating)}
                        </p>
                      </div>

                      <span
                        className="shrink-0 text-xs"
                        style={{ color: theme.muted }}
                      >
                        {review.date
                          ? new Date(review.date).toLocaleDateString("en-IN")
                          : ""}
                      </span>
                    </div>

                    <p
                      className="mt-3 break-words text-sm leading-7"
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
