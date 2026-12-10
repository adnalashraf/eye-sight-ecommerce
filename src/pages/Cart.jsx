
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";

import {
  removeFromCart,
  increaseQuantity,
  decreaseQuantity
} from "../redux/slice/cartSlice";

function Cart() {
  const dispatch = useDispatch();

  const { cartItems } = useSelector((state) => state.cart);

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

  const handleIncrease = (item) => {
    if (
      item.stock != null &&
      item.quantity >= Number(item.stock)
    ) {
      toast.error("Maximum available stock reached!");
      return;
    }

    dispatch(increaseQuantity(item.id));
  };

  const handleDecrease = (item) => {
    if (item.quantity <= 1) {
      toast.error("Minimum quantity is 1.");
      return;
    }

    dispatch(decreaseQuantity(item.id));
  };

  const handleRemove = (item) => {
    dispatch(removeFromCart(item.id));
    toast.success(`${item.name} removed from cart!`);
  };

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />

        <div className="min-h-screen bg-[#F6F3EA] flex items-center justify-center px-4 py-16">
          <div className="bg-white border border-[#DDE3D6] rounded-2xl shadow-sm p-8 sm:p-12 max-w-lg w-full text-center">

            <div className="w-20 h-20 bg-[#DDE3D6] rounded-full flex items-center justify-center mx-auto">
              <span className="text-4xl">🛒</span>
            </div>

            <p className="text-[#C9A961] text-xs font-bold uppercase tracking-[0.25em] mt-7">
              Eye Sight Collection
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D33] mt-3">
              Your Cart is Empty
            </h1>

            <p className="text-[#4A5A54] mt-3 leading-relaxed">
              Looks like you haven't added any eyewear yet.
              Discover something you love!
            </p>

            <Link
              to="/"
              className="inline-block bg-[#0F3D33] text-white font-semibold px-8 py-3 rounded-lg mt-7 hover:bg-[#0A2B24] transition"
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

      <div className="min-h-screen bg-[#F6F3EA] px-4 sm:px-6 lg:px-12 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto">

          {/* Page Heading */}
          <div className="mb-8">
            <p className="text-[#C9A961] text-sm font-semibold uppercase tracking-[0.2em]">
              Eye Sight Shopping
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F3D33] mt-2">
              Shopping Cart
            </h1>

            <p className="text-[#4A5A54] mt-2">
              You have {totalItems} item(s) in your cart.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Cart Products */}
            <div className="lg:col-span-2 space-y-5">

              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#DDE3D6] shadow-sm p-4 sm:p-6 flex flex-col sm:flex-row gap-5"
                >

                  {/* Product Image */}
                  <Link
                    to={`/product/${item.id}`}
                    className="shrink-0"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full sm:w-36 h-48 sm:h-36 object-cover rounded-xl bg-[#F6F3EA]"
                    />
                  </Link>

                  {/* Product Information */}
                  <div className="flex-1 min-w-0">

                    <p className="text-xs uppercase tracking-widest text-[#C9A961] font-bold">
                      {item.category || "Eyewear"}
                    </p>

                    <Link to={`/product/${item.id}`}>
                      <h2 className="text-lg sm:text-xl font-bold text-[#0F3D33] mt-2 hover:text-[#C9A961] transition">
                        {item.name}
                      </h2>
                    </Link>

                    <p className="text-[#0F3D33] font-bold text-lg mt-2">
                      {formatPrice(item.price)}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex flex-wrap items-center gap-3 mt-5">

                      <span className="text-sm text-[#4A5A54]">
                        Quantity:
                      </span>

                      <div className="flex items-center border border-[#DDE3D6] rounded-lg overflow-hidden">

                        <button
                          type="button"
                          onClick={() => handleDecrease(item)}
                          disabled={item.quantity <= 1}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="w-9 h-9 text-[#0F3D33] hover:bg-[#DDE3D6] disabled:opacity-40 transition"
                        >
                          -
                        </button>

                        <span className="w-10 text-center font-semibold text-[#17201D]">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() => handleIncrease(item)}
                          disabled={
                            item.stock != null &&
                            item.quantity >= Number(item.stock)
                          }
                          aria-label={`Increase quantity of ${item.name}`}
                          className="w-9 h-9 text-[#0F3D33] hover:bg-[#DDE3D6] disabled:opacity-40 transition"
                        >
                          +
                        </button>

                      </div>
                    </div>

                    {/* Remove Product */}
                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      className="text-sm text-red-600 font-medium mt-4 hover:text-red-800 hover:underline"
                    >
                      Remove Item
                    </button>

                  </div>

                  {/* Item Total */}
                  <div className="sm:text-right sm:min-w-28">

                    <p className="text-xs text-[#4A5A54]">
                      Item Total
                    </p>

                    <p className="text-lg font-bold text-[#0F3D33] mt-1">
                      {formatPrice(item.price * item.quantity)}
                    </p>

                  </div>

                </div>
              ))}

              {/* Continue Shopping */}
              <Link
                to="/"
                className="inline-flex items-center gap-2 text-[#0F3D33] font-semibold hover:text-[#C9A961] transition"
              >
                <span>←</span>
                Continue Shopping
              </Link>

            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">

              <div className="bg-white rounded-2xl border border-[#DDE3D6] shadow-sm p-6 lg:sticky lg:top-6">

                <p className="text-xs text-[#C9A961] font-bold uppercase tracking-[0.2em]">
                  Your Purchase
                </p>

                <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D33] mt-2">
                  Order Summary
                </h2>

                <p className="text-sm text-[#4A5A54] mt-2">
                  Review your order before checkout.
                </p>

                <div className="border-t border-[#DDE3D6] my-6" />

                <div className="flex justify-between text-[#4A5A54] mb-4">
                  <span>Total Items</span>
                  <span className="font-semibold text-[#17201D]">
                    {totalItems}
                  </span>
                </div>

                <div className="flex justify-between text-[#4A5A54] mb-4">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#17201D]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                <div className="flex justify-between text-[#4A5A54] mb-4">
                  <span>Delivery</span>
                  <span className="text-[#0F3D33] font-semibold">
                    Free
                  </span>
                </div>

                <div className="border-t border-[#DDE3D6] my-5" />

                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-[#17201D]">
                    Total
                  </span>

                  <span className="text-2xl font-bold text-[#0F3D33]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>

                {/* Checkout */}
                <Link
                  to="/checkout"
                  className="block text-center bg-[#0F3D33] text-white font-bold w-full py-3.5 rounded-lg mt-7 hover:bg-[#0A2B24] transition"
                >
                  Proceed to Checkout
                </Link>

                <p className="text-center text-xs text-[#4A5A54] mt-4">
                  Thank you for shopping with Eye Sight.
                </p>

                <div className="flex items-center justify-center gap-2 mt-5">
                  <div className="h-px flex-1 bg-[#DDE3D6]" />
                  <span className="text-[#C9A961] text-xs">✦</span>
                  <div className="h-px flex-1 bg-[#DDE3D6]" />
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

export default Cart;
