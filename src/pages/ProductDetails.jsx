
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import axios from "axios";

import { addToCart } from "../redux/slice/cartSlice";

const API_URL = "http://localhost:3000";
const MAX_COMMENT_LENGTH = 500;

function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const products = useSelector(
    (state) => state.products.products
  );

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewName, setReviewName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  // Fetch reviews
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/reviews?productId=${id}`
        );

        setReviews(response.data);
      } catch (error) {
        console.error("Failed to fetch reviews:", error);
      }
    };

    fetchReviews();
  }, [id]);

  // Reset quantity when product changes
  useEffect(() => {
    setQuantity(1);
  }, [id]);

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
        <div className="text-6xl">👓</div>

        <h1 className="mt-5 text-3xl font-bold text-slate-900">
          Product Not Found
        </h1>

        <p className="mt-3 text-slate-500">
          Sorry, we couldn't find this eyewear product.
        </p>

        <Link
          to="/"
          className="mt-6 rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Back to Shopping
        </Link>
      </div>
    );
  }

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) =>
              total + Number(review.rating),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const handleQuantity = (value) => {
    const newQuantity = quantity + value;

    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    }
  };

  // Add to Cart
  const handleAddToCart = () => {
    if (product.stock <= 0) {
      alert("Sorry, this product is out of stock!");
      return;
    }

    dispatch(
      addToCart({
        ...product,
        quantity,
      })
    );

    alert("Product added to cart!");
  };

  // Submit Review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    setReviewMessage("");
    setReviewError("");

    if (!reviewName.trim()) {
      setReviewError("Please enter your name.");
      return;
    }

    if (rating === 0) {
      setReviewError("Please select a star rating.");
      return;
    }

    if (!comment.trim()) {
      setReviewError("Please write your review.");
      return;
    }

    if (comment.trim().length > MAX_COMMENT_LENGTH) {
      setReviewError("Your review is too long.");
      return;
    }

    setSubmitting(true);

    try {
      const newReview = {
        productId: String(product.id),
        productName: product.name,
        name: reviewName.trim(),
        rating,
        comment: comment.trim(),
        date: new Date().toISOString(),
      };

      const response = await axios.post(
        `${API_URL}/reviews`,
        newReview
      );

      setReviews((previousReviews) => [
        ...previousReviews,
        response.data,
      ]);

      setReviewName("");
      setRating(0);
      setComment("");

      setReviewMessage(
        "Your review has been submitted successfully!"
      );
    } catch (error) {
      console.error("Review submission failed:", error);
      setReviewError(
        "Unable to submit your review. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Product Section */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-12 lg:py-12">

        {/* Breadcrumb */}
        <div className="mb-7 flex flex-wrap items-center gap-2 text-sm text-slate-500">

          <Link to="/" className="transition hover:text-blue-600">
            Home
          </Link>

          <span>/</span>

          <Link
            to={
              product.category === "Sunglasses"
                ? "/sunglasses"
                : "/eyeglasses"
            }
            className="transition hover:text-blue-600"
          >
            {product.category}
          </Link>

          <span>/</span>

          <span className="font-medium text-slate-800">
            {product.name}
          </span>

        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">

          {/* Product Image */}
          <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">

            <div className="relative flex min-h-80 items-center justify-center bg-slate-100 sm:min-h-[450px] lg:min-h-[550px]">

              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-80 w-full object-cover sm:h-[450px] lg:h-[550px]"
                />
              ) : (
                <span className="text-8xl">👓</span>
              )}

              <span className="absolute left-5 top-5 rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-blue-600 shadow-sm">
                {product.category}
              </span>

            </div>

          </div>

          {/* Product Information */}
          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">

            <p className="text-sm font-semibold uppercase tracking-[3px] text-blue-600">
              Eye Sight Collection
            </p>

            <h1 className="mt-4 text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
              {product.description ||
                "Discover premium eyewear designed for comfort, quality and everyday style."}
            </p>

            {/* Rating */}
            <div className="mt-5 flex flex-wrap items-center gap-2">

              <div className="text-xl text-yellow-500">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span key={star}>
                    {Number(averageRating) >= star ? "★" : "☆"}
                  </span>
                ))}
              </div>

              <span className="font-semibold text-slate-800">
                {averageRating}/5
              </span>

              <span className="text-sm text-slate-400">
                ({reviews.length} reviews)
              </span>

            </div>

            {/* Price */}
            <div className="mt-7 border-b border-slate-100 pb-6">

              <p className="text-4xl font-bold text-blue-700">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Inclusive of all taxes
              </p>

            </div>

            {/* Specifications */}
            <div className="mt-7">

              <h2 className="mb-4 text-lg font-bold text-slate-900">
                Product Specifications
              </h2>

              <div className="grid grid-cols-2 gap-3">

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Brand</p>
                  <p className="mt-2 font-semibold text-slate-800">
                    {product.brand || "Eye Sight"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Category</p>
                  <p className="mt-2 font-semibold text-slate-800">
                    {product.category}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Material</p>
                  <p className="mt-2 font-semibold text-slate-800">
                    {product.material || "Not specified"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Color</p>
                  <p className="mt-2 font-semibold text-slate-800">
                    {product.color || "Not specified"}
                  </p>
                </div>

              </div>
            </div>

            {/* Stock */}
            <div className="mt-7">

              <p
                className={`text-sm font-semibold ${
                  product.stock > 0
                    ? "text-green-600"
                    : "text-red-500"
                }`}
              >
                {product.stock > 0
                  ? product.stock <= 3
                    ? `Only ${product.stock} items left`
                    : `${product.stock} items available`
                  : "Currently out of stock"}
              </p>

            </div>

            {/* Quantity */}
            <div className="mt-6">

              <p className="mb-3 font-semibold text-slate-800">
                Select Quantity
              </p>

              <div className="inline-flex items-center overflow-hidden rounded-xl border border-slate-200">

                <button
                  type="button"
                  onClick={() => handleQuantity(-1)}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="h-11 w-12 text-xl transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>

                <span className="w-12 text-center font-bold text-slate-900">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => handleQuantity(1)}
                  disabled={
                    quantity >= product.stock ||
                    product.stock <= 0
                  }
                  aria-label="Increase quantity"
                  className="h-11 w-12 text-xl transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>

              </div>

            </div>

            {/* Total Price */}
            <div className="mt-6 flex items-center justify-between rounded-xl bg-blue-50 p-5">

              <span className="font-medium text-slate-700">
                Total Price
              </span>

              <span className="text-2xl font-bold text-blue-700">
                ₹{(Number(product.price) * quantity).toLocaleString("en-IN")}
              </span>

            </div>

            {/* Add to Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="mt-6 w-full rounded-xl bg-blue-600 py-4 font-bold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {product.stock > 0
                ? "Add to Cart"
                : "Out of Stock"}
            </button>

            <div className="mt-5 grid grid-cols-2 gap-3 text-center text-xs font-medium text-slate-500">

              <div className="rounded-lg bg-slate-50 p-3">
                ✓ Quality Eyewear
              </div>

              <div className="rounded-lg bg-slate-50 p-3">
                ✓ Secure Shopping
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-12">

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[3px] text-blue-600">
            Customer Feedback
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Reviews & Ratings
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            See what customers think about this product.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

          {/* Review Form */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">

            <h3 className="text-2xl font-bold text-slate-900">
              Write a Review
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Share your experience with this eyewear.
            </p>

            <form onSubmit={handleReviewSubmit} className="mt-7">

              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Your Name
              </label>

              <input
                type="text"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                maxLength={50}
                placeholder="Enter your name"
                required
                className="mb-5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />

              <label className="mb-3 block text-sm font-semibold text-slate-700">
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
                    className={`text-3xl transition hover:scale-110 ${
                      rating >= star
                        ? "text-yellow-500"
                        : "text-slate-300"
                    }`}
                  >
                    ★
                  </button>
                ))}

              </div>

              <label className="mb-2 block text-sm font-semibold text-slate-700">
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
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3.5 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />

              <p className="mt-2 text-right text-xs text-slate-400">
                {comment.length}/{MAX_COMMENT_LENGTH} characters
              </p>

              {reviewError && (
                <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {reviewError}
                </p>
              )}

              {reviewMessage && (
                <p role="status" className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-600">
                  {reviewMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 w-full rounded-xl bg-blue-600 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>

            </form>
          </div>

          {/* Reviews List */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-8">

            <h3 className="text-2xl font-bold text-slate-900">
              Customer Reviews
            </h3>

            {/* Average Rating */}
            <div className="mt-6 rounded-2xl bg-blue-50 p-6">

              <p className="text-4xl font-bold text-blue-700">
                {averageRating}/5
              </p>

              <div className="mt-2 text-2xl text-yellow-500">
                {"★".repeat(
                  Math.round(Number(averageRating))
                )}
                {"☆".repeat(
                  5 - Math.round(Number(averageRating))
                )}
              </div>

              <p className="mt-2 text-sm text-slate-500">
                Based on {reviews.length} customer reviews
              </p>

            </div>

            {/* Review Items */}
            <div className="mt-7 space-y-5">

              {reviews.length === 0 && (
                <div className="py-10 text-center">
                  <p className="text-4xl">💬</p>

                  <p className="mt-3 font-semibold text-slate-800">
                    No Reviews Yet
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Be the first to review this product.
                  </p>
                </div>
              )}

              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="border-b border-slate-100 pb-5 last:border-0"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div>
                      <h4 className="font-bold text-slate-900">
                        {review.name}
                      </h4>

                      <p className="mt-1 text-yellow-500">
                        {"★".repeat(
                          Math.min(5, Math.max(0, Number(review.rating) || 0))
                        )}
                        {"☆".repeat(
                          5 - Math.min(5, Math.max(0, Number(review.rating) || 0))
                        )}
                      </p>
                    </div>

                    <span className="shrink-0 text-xs text-slate-400">
                      {review.date
                        ? new Date(review.date).toLocaleDateString("en-IN")
                        : ""}
                    </span>

                  </div>

                  <p className="mt-3 break-words text-sm leading-7 text-slate-600">
                    {review.comment}
                  </p>

                </div>
              ))}

            </div>
          </div>

        </div>
      </section>

    </div>
  );
}

export default ProductDetails;
