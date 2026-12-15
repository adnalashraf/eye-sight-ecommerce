
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";

import {
  removeFromWishlist,
  clearWishlist
} from "../redux/slice/wishlistSlice";

import { addToCart } from "../redux/slice/cartSlice";

function Wishlist() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { wishlistItems = [] } = useSelector(
    (state) => state.wishlist
  );

  const { cartItems = [] } = useSelector(
    (state) => state.cart
  );

  const { user } = useSelector((state) => state.auth);

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [confirmType, setConfirmType] = useState("single");
  const [processingItem, setProcessingItem] = useState(null);
  const [removing, setRemoving] = useState(false);

  // Latest added wishlist product first
  const sortedWishlistItems = [...wishlistItems].sort(
    (a, b) => {
      const dateA = new Date(
        a.addedAt || a.createdAt || 0
      ).getTime();

      const dateB = new Date(
        b.addedAt || b.createdAt || 0
      ).getTime();

      return dateB - dateA;
    }
  );

  // Check whether product already exists in cart
  const isProductInCart = (productId) => {
    return cartItems.some(
      (cartItem) =>
        String(cartItem.id) === String(productId)
    );
  };

  // Move product to cart or navigate to cart
  const handleMoveToCart = async (product) => {
    if (!user?.id) {
      toast.error("Please log in to access your cart.");
      navigate("/login");
      return;
    }

    // If already in cart, navigate directly
    if (isProductInCart(product.id)) {
      navigate("/cart");
      return;
    }

    if (Number(product.stock) <= 0) {
      toast.error("This product is currently out of stock.");
      return;
    }

    if (processingItem !== null) return;

    setProcessingItem(String(product.id));

    try {
      await dispatch(
        addToCart({
          userId: user.id,
          product,
          quantity: 1
        })
      ).unwrap();

      toast.success("Added to cart! Product remains in your wishlist.");

    } catch (error) {
      console.error("Add to cart failed:", error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to add product to cart."
      );

    } finally {
      setProcessingItem(null);
    }
  };

  // Open single product remove confirmation
  const handleRemove = (product) => {
    setSelectedItem(product);
    setConfirmType("single");
    setShowConfirm(true);
  };

  // Open remove all confirmation
  const handleRemoveAll = () => {
    if (!user?.id || wishlistItems.length === 0) return;

    setSelectedItem(null);
    setConfirmType("all");
    setShowConfirm(true);
  };

  // Confirm wishlist removal
  const confirmRemove = async () => {
    if (!user?.id || removing) return;

    setRemoving(true);

    try {
      if (confirmType === "all") {
        await dispatch(
          clearWishlist(user.id)
        ).unwrap();

        toast.success("All wishlist products removed!");

      } else {
        if (!selectedItem) return;

        await dispatch(
          removeFromWishlist({
            userId: user.id,
            productId: selectedItem.id
          })
        ).unwrap();

        toast.success(
          `${selectedItem.name} removed from wishlist!`
        );
      }

      setShowConfirm(false);
      setSelectedItem(null);

    } catch (error) {
      console.error("Wishlist removal failed:", error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Unable to remove wishlist products."
      );

    } finally {
      setRemoving(false);
    }
  };

  // Cancel confirmation
  const cancelRemove = () => {
    if (removing) return;

    setShowConfirm(false);
    setSelectedItem(null);
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#F6F3EA] px-4 py-10 sm:px-6 md:py-14">
        <div className="mx-auto max-w-7xl">

          {/* Heading */}
          <div className="mb-10">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-[#C9A961]">
              Eye Sight
            </p>

            <h1 className="text-3xl font-bold text-[#0F3D33] sm:text-4xl">
              My Wishlist{" "}
              <span className="text-[#C9A961]">♥</span>
            </h1>

            <p className="mt-3 text-sm text-[#4A5A54] sm:text-base">
              Your favourite eyewear, all in one place.
            </p>
          </div>

          {/* Empty Wishlist */}
          {wishlistItems.length === 0 ? (
            <div className="rounded-2xl border border-[#DDE3D6] bg-white px-5 py-16 text-center shadow-sm">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#DDE3D6] text-5xl">
                ❤️
              </div>

              <h2 className="mt-6 text-2xl font-bold text-[#0F3D33]">
                Your Wishlist is Empty
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#4A5A54]">
                You haven't saved any products yet. Explore our
                collection and add your favourite eyewear here.
              </p>

              <Link
                to="/"
                className="mt-7 inline-flex rounded-lg border-2 border-[#0F3D33] px-7 py-3 font-semibold text-[#0F3D33] transition hover:bg-[#0F3D33] hover:text-white"
              >
                Explore Products
              </Link>

            </div>
          ) : (
            <>

              {/* Wishlist Summary */}
              <div className="mb-6 flex flex-col gap-4 rounded-xl border border-[#DDE3D6] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">

                <div>
                  <h2 className="font-bold text-[#0F3D33]">
                    Saved Products
                  </h2>

                  <p className="mt-1 text-sm text-[#4A5A54]">
                    {wishlistItems.length}{" "}
                    {wishlistItems.length === 1 ? "item" : "items"} in
                    your wishlist
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleRemoveAll}
                  disabled={removing}
                  className="rounded-lg border border-red-400 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                >
                  Remove All
                </button>

              </div>

              {/* Wishlist Products */}
              <div className="grid grid-cols-1 gap-6 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {sortedWishlistItems.map((item) => {
                  const isProcessing =
                    processingItem === String(item.id);

                  const isInCart =
                    isProductInCart(item.id);

                  const isOutOfStock =
                    Number(item.stock) <= 0;

                  return (
                    <div
                      key={item.id}
                      className="group overflow-hidden rounded-2xl border border-[#DDE3D6] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >

                      {/* Product Image */}
                      <div className="relative p-3">

                        <Link to={`/product/${item.id}`}>
                          <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[#DDE3D6] bg-white p-4">

                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src =
                                    "https://placehold.co/400x400/FFFFFF/0F3D33?text=Eye+Sight";
                                }}
                                className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <span className="text-6xl">
                                🕶️
                              </span>
                            )}

                          </div>
                        </Link>

                        {/* Category */}
                        <span className="absolute left-5 top-5 rounded-full border border-[#DDE3D6] bg-white px-3 py-1 text-xs font-semibold text-[#0F3D33] shadow-sm">
                          {item.category || "Sunglasses"}
                        </span>

                        {/* Remove Heart */}
                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-red-300 bg-white text-red-500 transition hover:bg-red-50"
                        >
                          ♥
                        </button>

                      </div>

                      {/* Product Details */}
                      <div className="p-5">

                        <Link to={`/product/${item.id}`}>
                          <h2 className="min-h-12 text-lg font-bold text-[#0F3D33] transition hover:text-[#C9A961]">
                            {item.name}
                          </h2>
                        </Link>

                        {/* Price */}
                        <p className="mt-2 text-xl font-bold text-[#0F3D33]">
                          ₹{Number(item.price).toLocaleString("en-IN")}
                        </p>

                        {/* Stock Status */}
                        <p
                          className={`mt-3 text-sm font-medium ${
                            isOutOfStock
                              ? "text-red-500"
                              : Number(item.stock) <= 3
                                ? "text-orange-500"
                                : "text-[#0F3D33]"
                          }`}
                        >
                          {isOutOfStock
                            ? "Out of Stock"
                            : Number(item.stock) <= 3
                              ? `Only ${item.stock} left`
                              : "In Stock"}
                        </p>

                        {/* Move to Cart / Go to Cart */}
                        <button
                          type="button"
                          onClick={() => handleMoveToCart(item)}
                          disabled={
                            isOutOfStock || isProcessing
                          }
                          className={`mt-5 w-full rounded-lg border-2 py-3 font-semibold transition ${
                            isInCart
                              ? "border-[#C9A961] bg-[#C9A961] text-[#0A2B24] hover:bg-[#D8BC78]"
                              : "border-[#0F3D33] text-[#0F3D33] hover:bg-[#0F3D33] hover:text-white"
                          } disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-300 disabled:text-slate-600`}
                        >
                          {isOutOfStock
                            ? "Out of Stock"
                            : isProcessing
                              ? "Adding..."
                              : isInCart
                                ? "Go to Cart →"
                                : "Move to Cart"}
                        </button>

                        {/* Remove Wishlist Button */}
                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          className="mt-3 w-full rounded-lg border border-red-300 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-50"
                        >
                          Remove from Wishlist
                        </button>

                      </div>
                    </div>
                  );
                })}

              </div>
            </>
          )}

        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6"
          onClick={cancelRemove}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="wishlist-remove-title"
            className="w-full max-w-md rounded-2xl border border-[#DDE3D6] bg-[#F6F3EA] p-7 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <span className="text-3xl">🗑️</span>
            </div>

            <h2
              id="wishlist-remove-title"
              className="mt-5 text-center text-xl font-bold text-[#0F3D33] sm:text-2xl"
            >
              {confirmType === "all"
                ? "Remove All Wishlist Products?"
                : "Remove from Wishlist?"}
            </h2>

            <p className="mt-3 text-center leading-relaxed text-[#4A5A54]">
              {confirmType === "all" ? (
                <>
                  Are you sure you want to remove{" "}
                  <span className="font-bold text-[#0F3D33]">
                    all {wishlistItems.length} products
                  </span>{" "}
                  from your wishlist?
                </>
              ) : (
                <>
                  Are you sure you want to remove{" "}
                  <span className="font-bold text-[#0F3D33]">
                    {selectedItem?.name}
                  </span>{" "}
                  from your wishlist?
                </>
              )}
            </p>

            <div className="mt-8 flex gap-3">

              <button
                type="button"
                onClick={cancelRemove}
                disabled={removing}
                className="flex-1 rounded-lg border-2 border-[#0F3D33] py-3 font-semibold text-[#0F3D33] transition hover:bg-[#DDE3D6] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmRemove}
                disabled={removing}
                className="flex-1 rounded-lg border-2 border-red-600 bg-red-600 py-3 font-semibold text-white transition hover:border-red-700 hover:bg-red-700 disabled:opacity-50"
              >
                {removing ? "Removing..." : "Yes, Remove"}
              </button>

            </div>

            <p className="mt-5 text-center text-xs text-[#4A5A54]">
              Eye Sight · Shopping Collection
            </p>

          </div>
        </div>
      )}

    </>
  );
}

export default Wishlist;
