
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";

import {
  removeFromCart,
  updateCartQuantity,
  clearCart,
} from "../redux/slice/cartSlice";

function Cart() {
  const dispatch = useDispatch();

  const { cartItems = [], loading } = useSelector(
    (state) => state.cart
  );

  const { user } = useSelector((state) => state.auth);

  // Latest added products appear first
  const sortedCartItems = [...cartItems].reverse();

  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [confirmType, setConfirmType] = useState("single");
  const [busyItemId, setBusyItemId] = useState("");
  const [removing, setRemoving] = useState(false);
  const [clearing, setClearing] = useState(false);

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  );

  const totalItems = cartItems.length;

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

  // Use the actual database record ID for quantity updates
  const changeQuantity = async (item, newQuantity) => {
    if (!user?.id) {
      toast.error("Please log in to update your cart.");
      return;
    }

    const recordId = String(item._cartRecordId || "");

    if (!recordId) {
      toast.error("Cart record ID is missing. Please refresh your cart.");
      return;
    }

    if (busyItemId === recordId) return;

    const quantity = Number(newQuantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      toast.error("Minimum quantity is 1.");
      return;
    }

    const stock =
      item.stock === null || item.stock === undefined
        ? Infinity
        : Number(item.stock);

    if (Number.isFinite(stock) && quantity > stock) {
      toast.error("Maximum available stock reached!");
      return;
    }

    setBusyItemId(recordId);

    try {
      await dispatch(
        updateCartQuantity({
          userId: user.id,
          productId: item.id,
          cartRecordId: recordId,
          quantity,
        })
      ).unwrap();

      toast.success("Cart quantity updated!");
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error.message || "Failed to update quantity."
      );
    } finally {
      setBusyItemId("");
    }
  };

  const handleIncrease = (item) => {
    changeQuantity(item, Number(item.quantity) + 1);
  };

  const handleDecrease = (item) => {
    if (Number(item.quantity) <= 1) {
      toast.error("Minimum quantity is 1.");
      return;
    }

    changeQuantity(item, Number(item.quantity) - 1);
  };

  // Open individual removal confirmation
  const handleRemove = (item) => {
    setSelectedItem(item);
    setConfirmType("single");
    setShowConfirm(true);
  };

  // Open remove all confirmation
  const handleRemoveAll = () => {
    if (!user?.id || cartItems.length === 0) return;

    setSelectedItem(null);
    setConfirmType("all");
    setShowConfirm(true);
  };

  // Confirm removal
  const confirmRemove = async () => {
    if (!user?.id || removing || clearing) return;

    if (confirmType === "single" && !selectedItem) return;

    if (busyItemId) {
      toast.error("Please wait for the quantity update to finish.");
      return;
    }

    if (confirmType === "all") {
      setClearing(true);

      try {
        await dispatch(clearCart(user.id)).unwrap();

        toast.success("All products removed from your cart!");

        setShowConfirm(false);
        setSelectedItem(null);
      } catch (error) {
        toast.error(
          typeof error === "string"
            ? error
            : error.message || "Failed to clear cart."
        );
      } finally {
        setClearing(false);
      }

      return;
    }

    setRemoving(true);

    try {
      await dispatch(
        removeFromCart({
          userId: user.id,
          productId: selectedItem.id,
        })
      ).unwrap();

      toast.success(`${selectedItem.name} removed from cart!`);

      setShowConfirm(false);
      setSelectedItem(null);
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error.message || "Failed to remove item."
      );
    } finally {
      setRemoving(false);
    }
  };

  const cancelRemove = () => {
    if (removing || clearing) return;

    setShowConfirm(false);
    setSelectedItem(null);
  };

  const isConfirming = removing || clearing;

  // Loading Cart
  if (loading) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-screen items-center justify-center bg-[#F6F3EA]">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#DDE3D6] border-t-[#C9A961]" />

            <p className="font-semibold text-[#0F3D33]">
              Loading your cart...
            </p>
          </div>
        </div>
      </>
    );
  }

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />

        <div className="flex min-h-screen items-center justify-center bg-[#F6F3EA] px-4 py-16">
          <div className="w-full max-w-lg rounded-2xl border border-[#DDE3D6] bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#DDE3D6]">
              <span className="text-4xl">🛒</span>
            </div>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-[#C9A961]">
              Eye Sight Collection
            </p>

            <h1 className="mt-3 text-2xl font-bold text-[#0F3D33] sm:text-3xl">
              Your Cart is Empty
            </h1>

            <p className="mt-3 leading-relaxed text-[#4A5A54]">
              Looks like you haven't added any eyewear yet.
              Discover something you love!
            </p>

            <Link
              to="/"
              className="mt-7 inline-block rounded-lg border-2 border-[#0F3D33] px-8 py-3 font-semibold text-[#0F3D33] transition hover:bg-[#0F3D33] hover:text-white"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#F6F3EA] px-4 py-8 sm:px-6 sm:py-12 lg:px-12">
        <div className="mx-auto max-w-7xl">
          {/* Page Heading */}
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#C9A961]">
              Eye Sight Shopping
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#0F3D33] sm:text-4xl">
              Shopping Cart
            </h1>

            <p className="mt-2 text-[#4A5A54]">
              You have {totalItems} item(s) in your cart.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {/* Cart Products */}
            <div className="space-y-5 lg:col-span-2">
              {/* Cart Actions */}
              <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3D6] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-semibold text-[#0F3D33]">
                  Your Cart Products ({cartItems.length})
                </p>

                <button
                  type="button"
                  onClick={handleRemoveAll}
                  disabled={Boolean(busyItemId) || isConfirming}
                  className="rounded-lg border border-red-400 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Remove All
                </button>
              </div>

              {/* Products - Latest Added First */}
              {sortedCartItems.map((item) => {
                const recordId = String(item._cartRecordId || "");
                const isBusy = busyItemId === recordId;
                const quantity = Number(item.quantity) || 1;

                const stock =
                  item.stock === null || item.stock === undefined
                    ? Infinity
                    : Number(item.stock);

                const hasStockLimit = Number.isFinite(stock);
                const reachedStock =
                  hasStockLimit && quantity >= stock;

                return (
                  <div
                    key={recordId || item.id}
                    className="flex flex-col gap-5 rounded-2xl border border-[#DDE3D6] bg-white p-4 shadow-sm sm:flex-row sm:p-6"
                  >
                    {/* Product Image */}
                    <Link
                      to={`/product/${item.id}`}
                      className="w-full shrink-0 sm:w-36"
                    >
                      <div className="flex h-56 w-full items-center justify-center overflow-hidden rounded-xl border border-[#DDE3D6] bg-white p-3 sm:h-36 sm:w-36">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                "https://placehold.co/400x400/FFFFFF/0F3D33?text=Eye+Sight";
                            }}
                            className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
                          />
                        ) : (
                          <span className="text-5xl">🕶️</span>
                        )}
                      </div>
                    </Link>

                    {/* Product Information */}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-widest text-[#C9A961]">
                        {item.category || "Eyewear"}
                      </p>

                      <Link to={`/product/${item.id}`}>
                        <h2 className="mt-2 text-lg font-bold text-[#0F3D33] transition hover:text-[#C9A961] sm:text-xl">
                          {item.name}
                        </h2>
                      </Link>

                      <p className="mt-2 text-lg font-bold text-[#0F3D33]">
                        {formatPrice(item.price)}
                      </p>

                      {/* Quantity Controls */}
                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        <span className="text-sm text-[#4A5A54]">
                          Quantity:
                        </span>

                        <div className="flex items-center overflow-hidden rounded-lg border-2 border-[#C9A961]">
                          <button
                            type="button"
                            onClick={() => handleDecrease(item)}
                            disabled={quantity <= 1 || isBusy || Boolean(busyItemId)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="h-10 w-10 border-r border-[#C9A961] text-[#0F3D33] transition hover:bg-[#F6F3EA] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            −
                          </button>

                          <span className="w-12 text-center font-semibold text-[#17201D]">
                            {isBusy ? "..." : quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleIncrease(item)}
                            disabled={
                              isBusy ||
                              Boolean(busyItemId) ||
                              reachedStock
                            }
                            aria-label={`Increase quantity of ${item.name}`}
                            className="h-10 w-10 border-l border-[#C9A961] text-[#0F3D33] transition hover:bg-[#F6F3EA] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>

                        {reachedStock && (
                          <span className="text-xs text-orange-600">
                            Maximum stock reached
                          </span>
                        )}
                      </div>

                      {/* Remove Product */}
                      <button
                        type="button"
                        onClick={() => handleRemove(item)}
                        disabled={isBusy || Boolean(busyItemId)}
                        className="mt-4 inline-flex items-center justify-center rounded-lg border border-red-400 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        Remove Item
                      </button>
                    </div>

                    {/* Item Total */}
                    <div className="sm:min-w-28 sm:text-right">
                      <p className="text-xs text-[#4A5A54]">
                        Item Total
                      </p>

                      <p className="mt-1 text-lg font-bold text-[#0F3D33]">
                        {formatPrice(Number(item.price) * quantity)}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Continue Shopping */}
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-lg border border-[#0F3D33] px-5 py-3 font-semibold text-[#0F3D33] transition hover:bg-[#0F3D33] hover:text-white"
              >
                <span>←</span>
                Continue Shopping
              </Link>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm lg:sticky lg:top-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A961]">
                  Your Purchase
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#0F3D33] sm:text-2xl">
                  Order Summary
                </h2>

                <p className="mt-2 text-sm text-[#4A5A54]">
                  Review your order before checkout.
                </p>

                <div className="my-6 border-t border-[#DDE3D6]" />

                <div className="mb-4 flex justify-between text-[#4A5A54]">
                  <span>Total Items</span>
                  <span className="font-semibold text-[#17201D]">
                    {totalItems}
                  </span>
                </div>

                <div className="mb-4 flex justify-between text-[#4A5A54]">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#17201D]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                <div className="mb-4 flex justify-between text-[#4A5A54]">
                  <span>Delivery</span>
                  <span className="font-semibold text-[#0F3D33]">
                    Free
                  </span>
                </div>

                <div className="my-5 border-t border-[#DDE3D6]" />

                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-[#17201D]">
                    Total
                  </span>

                  <span className="text-2xl font-bold text-[#0F3D33]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                <Link
                  to="/checkout"
                  className="mt-7 block w-full rounded-lg border-2 border-[#0F3D33] py-3.5 text-center font-bold text-[#0F3D33] transition hover:bg-[#0F3D33] hover:text-white"
                >
                  Proceed to Checkout
                </Link>

                <p className="mt-4 text-center text-xs text-[#4A5A54]">
                  Thank you for shopping with Eye Sight.
                </p>

                <div className="mt-5 flex items-center justify-center gap-2">
                  <div className="h-px flex-1 bg-[#DDE3D6]" />
                  <span className="text-xs text-[#C9A961]">✦</span>
                  <div className="h-px flex-1 bg-[#DDE3D6]" />
                </div>
              </div>
            </div>
          </div>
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
            aria-labelledby="remove-title"
            className="w-full max-w-md rounded-2xl border border-[#DDE3D6] bg-[#F6F3EA] p-7 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <span className="text-3xl">🗑️</span>
            </div>

            <h2
              id="remove-title"
              className="mt-5 text-center text-xl font-bold text-[#0F3D33] sm:text-2xl"
            >
              {confirmType === "all"
                ? "Remove All Cart Products?"
                : "Remove Item?"}
            </h2>

            <p className="mt-3 text-center leading-relaxed text-[#4A5A54]">
              {confirmType === "all" ? (
                <>
                  Are you sure you want to remove{" "}
                  <span className="font-bold text-[#0F3D33]">
                    all {cartItems.length} products
                  </span>{" "}
                  from your shopping cart?
                </>
              ) : (
                <>
                  Are you sure you want to remove{" "}
                  <span className="font-bold text-[#0F3D33]">
                    {selectedItem?.name}
                  </span>{" "}
                  from your shopping cart?
                </>
              )}
            </p>

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={cancelRemove}
                disabled={isConfirming}
                className="flex-1 rounded-lg border-2 border-[#0F3D33] py-3 font-semibold text-[#0F3D33] transition hover:bg-[#DDE3D6] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmRemove}
                disabled={isConfirming}
                className="flex-1 rounded-lg border-2 border-red-600 bg-red-600 py-3 font-semibold text-white transition hover:border-red-700 hover:bg-red-700 disabled:opacity-50"
              >
                {isConfirming ? "Removing..." : "Yes, Remove"}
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

export default Cart;
