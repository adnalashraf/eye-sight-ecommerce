
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";
import { fetchOrders, cancelOrder } from "../redux/slice/orderSlice";

function Orders() {
  const dispatch = useDispatch();
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  const { user } = useSelector((state) => state.auth);

  const { orders, loading, error } = useSelector(
    (state) => state.orders
  );

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchOrders(user.id));
    }
  }, [dispatch, user?.id]);

  useEffect(() => {
    if (error) {
      toast.error("Failed to load your orders. Please try again.");
    }
  }, [error]);

  const handleRetry = () => {
    if (user?.id) {
      dispatch(fetchOrders(user.id));
    }
  };

  const handleCancelOrder = async (order) => {
    if (cancellingOrderId) return;

    toast(
      (t) => (
        <div className="flex flex-col gap-3">
          <p className="font-semibold text-gray-800">
            Cancel order #{order.id}?
          </p>

          <p className="text-sm text-gray-600">
            Are you sure you want to cancel this order?
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                toast.dismiss(t.id);
                confirmCancelOrder(order);
              }}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Yes, Cancel
            </button>

            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              Keep Order
            </button>
          </div>
        </div>
      ),
      {
        duration: 6000,
        position: "top-center",
        style: {
          background: "#FFFFFF",
          padding: "16px",
          borderRadius: "12px",
          maxWidth: "380px"
        }
      }
    );
  };

  const confirmCancelOrder = async (order) => {
    setCancellingOrderId(String(order.id));

    try {
      await dispatch(cancelOrder(order.id)).unwrap();

      toast.success("Your order has been cancelled.", {
        position: "top-center"
      });
    } catch (cancelError) {
      toast.error(
        typeof cancelError === "string"
          ? cancelError
          : "Unable to cancel this order. Please try again.",
        {
          position: "top-center"
        }
      );
    } finally {
      setCancellingOrderId(null);
    }
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const getStatusStyle = (status) => {
    const currentStatus = status?.toLowerCase();

    if (currentStatus === "delivered") {
      return "bg-[#DDE3D6] text-[#0F3D33]";
    }

    if (currentStatus === "cancelled") {
      return "bg-red-100 text-red-700";
    }

    if (currentStatus === "shipped") {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-[#F6EED9] text-[#856A2D]";
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#F6F3EA] px-4 py-10 sm:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">

          <div className="mb-10">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#C9A961]">
              Eye Sight
            </p>

            <h1 className="text-3xl font-bold text-[#0F3D33] sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-3 text-sm text-[#4A5A54] sm:text-base">
              Track your purchases and view your order history.
            </p>
          </div>

          {!loading && !error && orders.length > 0 && (
            <div className="mb-6 flex items-center justify-between rounded-xl border border-[#DDE3D6] bg-white p-5">
              <div>
                <h2 className="font-bold text-[#0F3D33]">
                  Your Order History
                </h2>

                <p className="mt-1 text-sm text-[#4A5A54]">
                  {orders.length}{" "}
                  {orders.length === 1 ? "order" : "orders"} found
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DDE3D6] text-xl text-[#0F3D33]">
                📦
              </div>
            </div>
          )}

          {loading && (
            <div className="rounded-2xl border border-[#DDE3D6] bg-white px-5 py-16 text-center shadow-sm">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#DDE3D6] border-t-[#0F3D33]" />

              <p className="font-medium text-[#4A5A54]">
                Loading your orders...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="font-medium text-red-600">
                Unable to load your orders.
              </p>

              <button
                type="button"
                onClick={handleRetry}
                className="mt-4 rounded-lg bg-[#0F3D33] px-6 py-2 font-semibold text-white transition hover:bg-[#0A2B24]"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && orders.length === 0 && (
            <div className="rounded-2xl border border-[#DDE3D6] bg-white px-5 py-16 text-center shadow-sm">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#DDE3D6] text-4xl">
                🛍️
              </div>

              <h2 className="text-2xl font-bold text-[#0F3D33]">
                No Orders Yet
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#4A5A54]">
                You haven't placed any orders yet. Explore our sunglasses collection and find your perfect style.
              </p>

              <Link
                to="/"
                className="mt-7 inline-flex items-center justify-center rounded-lg bg-[#0F3D33] px-7 py-3 font-semibold text-white transition hover:bg-[#0A2B24]"
              >
                Start Shopping
              </Link>
            </div>
          )}

          {!loading && !error && orders.length > 0 && (
            <div className="space-y-6">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-[#DDE3D6] bg-white shadow-sm transition hover:shadow-md"
                >

                  <div className="flex flex-col gap-4 border-b border-[#DDE3D6] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#4A5A54]">
                        Order ID
                      </p>

                      <h2 className="mt-1 break-all text-lg font-bold text-[#0F3D33]">
                        #{order.id}
                      </h2>

                      <p className="mt-2 text-sm text-[#4A5A54]">
                        Ordered on{" "}
                        {order.orderDate
                          ? new Date(order.orderDate).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric"
                              }
                            )
                          : "Date unavailable"}
                      </p>
                    </div>

                    <div>
                      <span
                        className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(order.status)}`}
                      >
                        {order.status || "Placed"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-5 p-5 sm:p-6">
                    {order.items?.map((item, index) => (
                      <div
                        key={item.id || index}
                        className="flex flex-col gap-4 border-b border-[#DDE3D6] pb-5 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-[#E8E3D8] bg-white p-2 sm:h-32 sm:w-32">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name || "Ordered product"}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-3xl">
                              🕶️
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-[#0F3D33]">
                            {item.name || "Sunglasses Product"}
                          </h3>

                          <p className="mt-2 text-sm text-[#4A5A54]">
                            Quantity: {item.quantity}
                          </p>

                          <p className="mt-1 text-sm text-[#4A5A54]">
                            Unit Price: {formatPrice(item.price)}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <p className="text-xs text-[#4A5A54]">
                            Item Total
                          </p>

                          <p className="mt-1 text-lg font-bold text-[#0F3D33]">
                            {formatPrice(
                              Number(item.price) * Number(item.quantity)
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[#DDE3D6] bg-[#F6F3EA] p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-[#4A5A54]">
                          Delivery Address
                        </p>

                        <p className="mt-1 text-sm font-medium text-[#17201D]">
                          {[
                            order.deliveryAddress?.street || order.address,
                            order.deliveryAddress?.city || order.city,
                            order.deliveryAddress?.pincode || order.pincode
                          ]
                            .filter(Boolean)
                            .join(", ") || "Address unavailable"}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-sm text-[#4A5A54]">
                          Total Amount
                        </p>

                        <p className="mt-1 text-2xl font-bold text-[#0F3D33]">
                          {formatPrice(order.totalAmount)}
                        </p>

                        {String(order.status || "Placed").toLowerCase() === "placed" && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order)}
                            disabled={cancellingOrderId !== null}
                            className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {cancellingOrderId === String(order.id)
                              ? "Cancelling..."
                              : "Cancel Order"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </>
  );
}

export default Orders;
