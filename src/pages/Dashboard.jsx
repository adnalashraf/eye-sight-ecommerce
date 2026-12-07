
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import { getOrders } from "../services/orderService";

function Dashboard() {
  const { user } = useSelector((state) => state.auth);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getOrders();

        const userOrders = data
          .filter(
            (order) =>
              String(order.userId) === String(user?.id)
          )
          .sort(
            (a, b) =>
              new Date(b.orderDate) - new Date(a.orderDate)
          );

        setOrders(userOrders);
      } catch (error) {
        console.error("Failed to fetch orders:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user?.id]);

  const totalSpent = orders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  const recentOrders = orders.slice(0, 3);

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 md:py-14">
        <div className="mx-auto max-w-6xl">

          {/* Welcome Section */}
          <div className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 to-blue-500 p-7 text-white shadow-lg sm:p-10">

            <p className="text-sm font-semibold uppercase tracking-[3px] text-blue-100">
              Eye Sight
            </p>

            <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
              Welcome, {user?.name || "Customer"}!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
              Manage your account, track your orders and explore our premium eyewear collection.
            </p>

            <Link
              to="/"
              className="mt-6 inline-flex rounded-lg bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Explore Collection
            </Link>

          </div>

          {/* Dashboard Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Orders
                </p>
                <span className="text-2xl">📦</span>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-900">
                {loading ? "..." : orders.length}
              </h2>

              <Link
                to="/orders"
                className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline"
              >
                View Orders →
              </Link>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Total Spent
                </p>
                <span className="text-2xl">💳</span>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-slate-900">
                {loading
                  ? "..."
                  : `₹${totalSpent.toLocaleString("en-IN")}`}
              </h2>

              <p className="mt-3 text-sm text-slate-400">
                Across your placed orders
              </p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  Account Status
                </p>
                <span className="text-2xl">✓</span>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-green-600">
                Active
              </h2>

              <p className="mt-3 text-sm text-slate-400">
                Your Eye Sight account
              </p>
            </div>

          </div>

          {/* Account Information */}
          <div className="mb-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                Account Information
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your registered account details.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

              <div className="rounded-xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">
                  Full Name
                </p>

                <p className="mt-2 break-words font-semibold text-slate-900">
                  {user?.name || "Not available"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-5">
                <p className="text-sm text-slate-500">
                  Email Address
                </p>

                <p className="mt-2 break-words font-semibold text-slate-900">
                  {user?.email || "Not available"}
                </p>
              </div>

            </div>

          </div>

          {/* Quick Links */}
          <div className="mb-8">
            <h2 className="mb-5 text-xl font-bold text-slate-900">
              Quick Access
            </h2>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

              <Link
                to="/orders"
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-3xl">📦</span>

                <h3 className="mt-4 font-bold text-slate-900">
                  My Orders
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  View and track your purchases.
                </p>
              </Link>

              <Link
                to="/wishlist"
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-3xl">❤️</span>

                <h3 className="mt-4 font-bold text-slate-900">
                  My Wishlist
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Find your saved eyewear.
                </p>
              </Link>

              <Link
                to="/"
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-3xl">🛍️</span>

                <h3 className="mt-4 font-bold text-slate-900">
                  Shop Products
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Explore our latest collection.
                </p>
              </Link>

            </div>
          </div>

          {/* Recent Orders */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Recent Orders
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your latest purchases.
                </p>
              </div>

              <Link
                to="/orders"
                className="text-sm font-semibold text-blue-600 hover:underline"
              >
                View All Orders →
              </Link>
            </div>

            {loading ? (
              <p className="py-8 text-center text-slate-500">
                Loading recent orders...
              </p>
            ) : recentOrders.length === 0 ? (
              <div className="rounded-xl bg-slate-50 px-5 py-10 text-center">
                <p className="text-3xl">🛍️</p>

                <h3 className="mt-3 font-bold text-slate-900">
                  No Orders Yet
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Your recent purchases will appear here.
                </p>

                <Link
                  to="/"
                  className="mt-5 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="space-y-4">

                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >

                    <div>
                      <h3 className="break-all font-bold text-slate-900">
                        Order #{order.id}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {order.orderDate
                          ? new Date(order.orderDate).toLocaleDateString("en-IN")
                          : "Date unavailable"}
                      </p>

                      <p className="mt-2 text-sm text-slate-600">
                        {order.items?.length || 0} product(s)
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {order.status || "Placed"}
                      </span>

                      <p className="font-bold text-slate-900">
                        ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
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
