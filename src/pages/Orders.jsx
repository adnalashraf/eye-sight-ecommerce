
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import { getOrders } from "../services/orderService";

function Orders() {
  const { user } = useSelector((state) => state.auth);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getOrders();

        const userOrders = data
          .filter(
            (order) =>
              String(order.userId) === String(user.id)
          )
          .sort(
            (a, b) =>
              new Date(b.orderDate) - new Date(a.orderDate)
          );

        setOrders(userOrders);
      } catch (error) {
        setError("Failed to load your orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchOrders();
    } else {
      setOrders([]);
      setLoading(false);
    }
  }, [user?.id]);

  const getStatusStyle = (status) => {
    const currentStatus = status?.toLowerCase();

    if (currentStatus === "delivered") {
      return "bg-green-100 text-green-700";
    }

    if (currentStatus === "cancelled") {
      return "bg-red-100 text-red-700";
    }

    if (currentStatus === "shipped") {
      return "bg-blue-100 text-blue-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">

          {/* Page Heading */}
          <div className="mb-10">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-blue-600">
              Eye Sight
            </p>

            <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-3 text-sm text-slate-500 sm:text-base">
              Track your purchases and view your order history.
            </p>
          </div>

          {/* Order Count */}
          {!loading && !error && orders.length > 0 && (
            <div className="mb-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  Your Order History
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {orders.length} {orders.length === 1 ? "order" : "orders"} found
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-xl text-blue-600">
                📦
              </div>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600"></div>

              <p className="font-medium text-slate-600">
                Loading your orders...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="font-medium text-red-600">
                {error}
              </p>
            </div>
          )}

          {/* Empty Orders */}
          {!loading && !error && orders.length === 0 && (
            <div className="rounded-2xl border border-slate-100 bg-white px-5 py-16 text-center shadow-sm">

              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-4xl">
                🛍️
              </div>

              <h2 className="text-2xl font-bold text-slate-900">
                No Orders Yet
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                You haven't placed any orders yet. Explore our eyewear collection and find your perfect style.
              </p>

              <Link
                to="/"
                className="mt-7 inline-flex items-center justify-center rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Start Shopping
              </Link>
            </div>
          )}

          {/* Orders List */}
          {!loading && !error && orders.length > 0 && (
            <div className="space-y-6">

              {orders.map((order) => (
                <div
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
                >

                  {/* Order Header */}
                  <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Order ID
                      </p>

                      <h2 className="mt-1 break-all text-lg font-bold text-slate-900">
                        #{order.id}
                      </h2>

                      <p className="mt-2 text-sm text-slate-500">
                        Ordered on{" "}
                        {order.orderDate
                          ? new Date(order.orderDate).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })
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

                  {/* Ordered Products */}
                  <div className="space-y-5 p-5 sm:p-6">

                    {order.items?.map((item, index) => (
                      <div
                        key={item.id || index}
                        className="flex flex-col gap-4 border-b border-slate-100 pb-5 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                      >

                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name || "Ordered product"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-3xl">
                              👓
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-slate-900">
                            {item.name || "Eyewear Product"}
                          </h3>

                          <p className="mt-2 text-sm text-slate-500">
                            Quantity: {item.quantity}
                          </p>

                          <p className="mt-1 text-sm text-slate-500">
                            Unit Price: ₹{Number(item.price).toLocaleString("en-IN")}
                          </p>
                        </div>

                        <div className="sm:text-right">
                          <p className="text-xs text-slate-400">
                            Item Total
                          </p>

                          <p className="mt-1 text-lg font-bold text-slate-900">
                            ₹{(
                              Number(item.price) * Number(item.quantity)
                            ).toLocaleString("en-IN")}
                          </p>
                        </div>

                      </div>
                    ))}

                  </div>

                  {/* Order Total */}
                  <div className="border-t border-slate-100 bg-slate-50 p-5 sm:p-6">

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                      <div>
                        <p className="text-sm text-slate-500">
                          Delivery Address
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-800">
                          {[order.address, order.city, order.pincode]
                            .filter(Boolean)
                            .join(", ") || "Address unavailable"}
                        </p>
                      </div>

                      <div className="sm:text-right">
                        <p className="text-sm text-slate-500">
                          Total Amount
                        </p>

                        <p className="mt-1 text-2xl font-bold text-blue-600">
                          ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                        </p>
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
