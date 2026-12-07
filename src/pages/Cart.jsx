
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";

import {
  removeFromCart,
  increaseQuantity,
  decreaseQuantity
} from "../redux/slice/cartSlice";

function Cart() {
  const dispatch = useDispatch();

  const { cartItems } = useSelector(
    (state) => state.cart
  );

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />

        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 sm:p-12 max-w-lg w-full text-center">

            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto">
              <span className="text-4xl">🛒</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-6">
              Your Cart is Empty
            </h1>

            <p className="text-gray-500 mt-3">
              Looks like you haven't added any eyewear yet.
              Discover something you love!
            </p>

            <Link
              to="/"
              className="inline-block bg-blue-600 text-white font-semibold px-8 py-3 rounded-xl mt-7 hover:bg-blue-700 transition"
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

      <div className="min-h-screen bg-gray-50 px-4 sm:px-6 lg:px-12 py-8 sm:py-12">

        <div className="max-w-7xl mx-auto">

          {/* Page Heading */}
          <div className="mb-8">

            <p className="text-blue-600 text-sm font-semibold uppercase tracking-widest">
              Eye Sight Shopping
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mt-2">
              Shopping Cart
            </h1>

            <p className="text-gray-500 mt-2">
              You have {totalItems} item(s) in your cart.
            </p>

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Cart Products */}
            <div className="lg:col-span-2 space-y-5">

              {cartItems.map((item) => (

                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-6 flex flex-col sm:flex-row gap-5"
                >

                  {/* Product Image */}
                  <Link
                    to={`/product/${item.id}`}
                    className="shrink-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full sm:w-36 h-48 sm:h-36 object-cover rounded-xl bg-gray-100"
                    />
                  </Link>

                  {/* Product Information */}
                  <div className="flex-1 min-w-0">

                    <p className="text-xs uppercase tracking-widest text-blue-600 font-semibold">
                      {item.category || "Eyewear"}
                    </p>

                    <Link to={`/product/${item.id}`}>
                      <h2 className="text-lg sm:text-xl font-bold text-gray-900 mt-2 hover:text-blue-600 transition">
                        {item.name}
                      </h2>
                    </Link>

                    <p className="text-blue-700 font-bold text-lg mt-2">
                      ₹{item.price}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex flex-wrap items-center gap-3 mt-5">

                      <span className="text-sm text-gray-500">
                        Quantity:
                      </span>

                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">

                        <button
                          type="button"
                          onClick={() =>
                            dispatch(decreaseQuantity(item.id))
                          }
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-9 h-9 hover:bg-gray-100 disabled:opacity-40"
                        >
                          -
                        </button>

                        <span className="w-10 text-center font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            dispatch(increaseQuantity(item.id))
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-9 h-9 hover:bg-gray-100 disabled:opacity-40"
                        >
                          +
                        </button>

                      </div>

                    </div>

                    {/* Remove Product */}
                    <button
                      type="button"
                      onClick={() =>
                        dispatch(removeFromCart(item.id))
                      }
                      className="text-sm text-red-500 font-medium mt-4 hover:text-red-700 hover:underline"
                    >
                      Remove Item
                    </button>

                  </div>

                  {/* Item Total */}
                  <div className="sm:text-right sm:min-w-28">

                    <p className="text-xs text-gray-400">
                      Item Total
                    </p>

                    <p className="text-lg font-bold text-gray-900 mt-1">
                      ₹{item.price * item.quantity}
                    </p>

                  </div>

                </div>

              ))}

              {/* Continue Shopping */}
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-800 transition"
              >
                <span>←</span>
                Continue Shopping
              </Link>

            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 lg:sticky lg:top-6">

                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
                  Order Summary
                </h2>

                <p className="text-sm text-gray-500 mt-2">
                  Review your order before checkout.
                </p>

                <div className="border-t border-gray-100 my-6" />

                <div className="flex justify-between text-gray-600 mb-4">
                  <span>Total Items</span>
                  <span className="font-semibold text-gray-900">
                    {totalItems}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600 mb-4">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ₹{totalPrice}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600 mb-4">
                  <span>Delivery</span>
                  <span className="text-green-600 font-semibold">
                    Free
                  </span>
                </div>

                <div className="border-t border-gray-100 my-5" />

                <div className="flex justify-between items-center">

                  <span className="text-lg font-bold text-gray-900">
                    Total
                  </span>

                  <span className="text-2xl font-bold text-blue-700">
                    ₹{totalPrice}
                  </span>

                </div>

                {/* Checkout */}
                <Link
                  to="/checkout"
                  className="block text-center bg-blue-600 text-white font-bold w-full py-3.5 rounded-xl mt-7 hover:bg-blue-700 transition"
                >
                  Proceed to Checkout
                </Link>

                <p className="text-center text-xs text-gray-400 mt-4">
                  Thank you for shopping with Eye Sight.
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>
    </>
  );
}

export default Cart;
