
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";
import { fetchOrders } from "../redux/slice/orderSlice";

function Dashboard() {
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const {
    orders,
    loading,
    error
  } = useSelector((state) => state.orders);

  const currentUserId = user?.id;

  useEffect(() => {
    if (currentUserId) {
      dispatch(fetchOrders(currentUserId));
    }
  }, [dispatch, currentUserId]);

  useEffect(() => {
    if (error) {
      toast.error("Unable to load your orders. Please try again.");
    }
  }, [error]);

  const handleRetry = () => {
    if (currentUserId) {
      dispatch(fetchOrders(currentUserId));
    }
  };

  const totalSpent = orders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  const recentOrders = orders.slice(0, 3);

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#F6F3EA] px-4 py-10 sm:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">

          {/* Welcome Section */}
          <div className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0A2B24] to-[#0F3D33] p-7 text-white shadow-lg sm:p-10">

            <p className="text-sm font-semibold uppercase tracking-[3px] text-[#C9A961]">
              Eye Sight
            </p>

            <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
              Welcome, {user?.name || "Customer"}!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#DDE3D6] sm:text-base">
              Manage your account, track your orders and explore our premium eyewear collection.
            </p>

            <Link
              to="/"
              className="mt-6 inline-flex rounded-lg bg-[#C9A961] px-6 py-3 font-semibold text-[#0A2B24] transition hover:bg-[#D8BC78]"
            >
              Explore Collection
            </Link>

          </div>

          {/* Dashboard Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {/* Total Orders */}
            <div className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#4A5A54]">
                  Total Orders
                </p>
                <span className="text-2xl">📦</span>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-[#0F3D33]">
                {loading ? "..." : orders.length}
              </h2>

              <Link
                to="/orders"
                className="mt-3 inline-block text-sm font-semibold text-[#0F3D33] hover:text-[#C9A961] hover:underline"
              >
                View Orders →
              </Link>
            </div>

            {/* Total Spent */}
            <div className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#4A5A54]">
                  Total Spent
                </p>
                <span className="text-2xl">💳</span>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-[#0F3D33]">
                {loading ? "..." : formatPrice(totalSpent)}
              </h2>

              <p className="mt-3 text-sm text-[#4A5A54]">
                Across your placed orders
              </p>
            </div>

            {/* Account Status */}
            <div className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#4A5A54]">
                  Account Status
                </p>
                <span className="text-2xl">✓</span>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-[#0F3D33]">
                Active
              </h2>

              <p className="mt-3 text-sm text-[#4A5A54]">
                Your Eye Sight account
              </p>
            </div>

          </div>

          {/* Account Information */}
          <div className="mb-8 rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#0F3D33]">
                Account Information
              </h2>

              <p className="mt-1 text-sm text-[#4A5A54]">
                Your registered account details.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

              <div className="rounded-xl bg-[#F6F3EA] p-5">
                <p className="text-sm text-[#4A5A54]">
                  Full Name
                </p>

                <p className="mt-2 break-words font-semibold text-[#17201D]">
                  {user?.name || "Not available"}
                </p>
              </div>

              <div className="rounded-xl bg-[#F6F3EA] p-5">
                <p className="text-sm text-[#4A5A54]">
                  Email Address
                </p>

                <p className="mt-2 break-words font-semibold text-[#17201D]">
                  {user?.email || "Not available"}
                </p>
              </div>

            </div>

          </div>

          {/* Quick Links */}
          <div className="mb-8">
            <h2 className="mb-5 text-xl font-bold text-[#0F3D33]">
              Quick Access
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

              <Link
                to="/orders"
                className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-3xl">📦</span>

                <h3 className="mt-4 font-bold text-[#0F3D33]">
                  My Orders
                </h3>

                <p className="mt-2 text-sm text-[#4A5A54]">
                  View and track your purchases.
                </p>
              </Link>

              <Link
                to="/wishlist"
                className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-3xl">❤️</span>

                <h3 className="mt-4 font-bold text-[#0F3D33]">
                  My Wishlist
                </h3>

                <p className="mt-2 text-sm text-[#4A5A54]">
                  Find your saved eyewear.
                </p>
              </Link>

              <Link
                to="/"
                className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-3xl">🛍️</span>

                <h3 className="mt-4 font-bold text-[#0F3D33]">
                  Shop Products
                </h3>

                <p className="mt-2 text-sm text-[#4A5A54]">
                  Explore our latest collection.
                </p>
              </Link>

            </div>
          </div>

          {/* Recent Orders */}
          <div className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#0F3D33]">
                  Recent Orders
                </h2>

                <p className="mt-1 text-sm text-[#4A5A54]">
                  Your latest purchases.
                </p>
              </div>

              <Link
                to="/orders"
                className="text-sm font-semibold text-[#0F3D33] hover:text-[#C9A961] hover:underline"
              >
                View All Orders →
              </Link>
            </div>

            {loading ? (
              <p className="py-8 text-center text-[#4A5A54]">
                Loading recent orders...
              </p>
            ) : error ? (
              <div className="rounded-xl bg-red-50 px-5 py-10 text-center">
                <p className="font-medium text-red-600">
                  Unable to load recent orders.
                </p>

                <button
                  type="button"
                  onClick={handleRetry}
                  className="mt-4 rounded-lg bg-[#0F3D33] px-6 py-2 font-semibold text-white transition hover:bg-[#0A2B24]"
                >
                  Try Again
                </button>
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="rounded-xl bg-[#F6F3EA] px-5 py-10 text-center">
                <p className="text-3xl">🛍️</p>

                <h3 className="mt-3 font-bold text-[#0F3D33]">
                  No Orders Yet
                </h3>

                <p className="mt-2 text-sm text-[#4A5A54]">
                  Your recent purchases will appear here.
                </p>

                <Link
                  to="/"
                  className="mt-5 inline-block rounded-lg bg-[#0F3D33] px-6 py-3 font-semibold text-white hover:bg-[#0A2B24]"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="space-y-4">

                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col gap-3 rounded-xl border border-[#DDE3D6] p-5 sm:flex-row sm:items-center sm:justify-between"
                  >

                    <div>
                      <h3 className="break-all font-bold text-[#0F3D33]">
                        Order #{order.id}
                      </h3>

                      <p className="mt-1 text-sm text-[#4A5A54]">
                        {order.orderDate
                          ? new Date(order.orderDate).toLocaleDateString(
                              "en-IN"
                            )
                          : "Date unavailable"}
                      </p>

                      <p className="mt-2 text-sm text-[#4A5A54]">
                        {order.items?.length || 0} product(s)
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <span className="rounded-full bg-[#DDE3D6] px-3 py-1 text-xs font-semibold text-[#0F3D33]">
                        {order.status || "Placed"}
                      </span>

                      <p className="font-bold text-[#0F3D33]">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>

                  </div>
                ))}

              </div>
            )}

          </div>

        </div>
      </div>
    </>
  );
}

export default Dashboard;
