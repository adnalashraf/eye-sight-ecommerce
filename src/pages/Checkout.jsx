
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";

import { placeOrder } from "../services/orderService";
import { clearCart } from "../redux/slice/cartSlice";

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { cartItems } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");

  const [loading, setLoading] = useState(false);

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

  const handleCheckout = async (e) => {
    e.preventDefault();

    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !pincode.trim()
    ) {
      toast.error("Please fill in all delivery details.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(pincode)) {
      toast.error("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (!user?.id) {
      toast.error("Please log in before placing an order.");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }

    setLoading(true);

    const orderData = {
      userId: user.id,
      customerName: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      pincode: pincode.trim(),
      items: cartItems,
      totalAmount: totalPrice,
      status: "Placed",
      orderDate: new Date().toISOString()
    };

    try {
      await placeOrder(orderData);

      dispatch(clearCart());

      toast.success("Your order has been placed successfully!");

      navigate("/");
    } catch (error) {
      console.error("Order placement failed:", error);

      toast.error("Unable to place your order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />

        <div className="min-h-screen bg-[#F6F3EA] flex items-center justify-center px-4 py-16">
          <div className="bg-white rounded-2xl border border-[#DDE3D6] shadow-sm p-8 sm:p-12 max-w-lg w-full text-center">

            <div className="w-20 h-20 bg-[#DDE3D6] rounded-full flex items-center justify-center mx-auto">
              <span className="text-4xl">🛒</span>
            </div>

            <p className="text-[#C9A961] text-xs font-bold uppercase tracking-[0.25em] mt-7">
              Eye Sight Collection
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F3D33] mt-3">
              Your Cart is Empty
            </h1>

            <p className="text-[#4A5A54] mt-3">
              Add some products before proceeding to checkout.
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

  const inputClass =
    "w-full border border-[#DDE3D6] bg-[#F6F3EA]/40 text-[#17201D] p-3 rounded-lg outline-none focus:border-[#C9A961] focus:ring-2 focus:ring-[#C9A961]/20 transition";

  const labelClass =
    "block text-sm font-semibold text-[#0F3D33] mb-2";

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#F6F3EA] px-4 sm:px-6 lg:px-12 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto">

          {/* Heading */}
          <div className="mb-8">
            <p className="text-[#C9A961] text-sm font-semibold uppercase tracking-[0.2em]">
              Eye Sight Shopping
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F3D33] mt-2">
              Checkout
            </h1>

            <p className="text-[#4A5A54] mt-2">
              Complete your delivery information to place your order.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Delivery Information */}
            <div className="lg:col-span-2 bg-white p-5 sm:p-8 rounded-2xl shadow-sm border border-[#DDE3D6]">

              <p className="text-xs text-[#C9A961] font-bold uppercase tracking-[0.2em]">
                Shipping Details
              </p>

              <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D33] mt-2">
                Delivery Information
              </h2>

              <p className="text-sm text-[#4A5A54] mt-2 mb-7">
                Enter the details where you want your eyewear delivered.
              </p>

              <form onSubmit={handleCheckout} className="space-y-5">

                {/* Name and Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  <div>
                    <label className={labelClass}>
                      Full Name
                    </label>

                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={60}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Email Address
                    </label>

                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className={inputClass}
                    />
                  </div>

                </div>

                {/* Phone */}
                <div>
                  <label className={labelClass}>
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) =>
                      setPhone(
                        e.target.value.replace(/\D/g, "").slice(0, 10)
                      )
                    }
                    maxLength={10}
                    required
                    className={inputClass}
                  />
                </div>

                {/* Address */}
                <div>
                  <label className={labelClass}>
                    Full Delivery Address
                  </label>

                  <textarea
                    placeholder="House number, street, area and landmark"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={4}
                    maxLength={300}
                    required
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {/* City and PIN */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  <div>
                    <label className={labelClass}>
                      City
                    </label>

                    <input
                      type="text"
                      placeholder="Enter your city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      maxLength={60}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      PIN Code
                    </label>

                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="6-digit PIN code"
                      value={pincode}
                      onChange={(e) =>
                        setPincode(
                          e.target.value.replace(/\D/g, "").slice(0, 6)
                        )
                      }
                      maxLength={6}
                      required
                      className={inputClass}
                    />
                  </div>

                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0F3D33] text-white font-bold py-4 rounded-lg hover:bg-[#0A2B24] transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {loading
                    ? "Placing Your Order..."
                    : `Place Order • ${formatPrice(totalPrice)}`}
                </button>

                <p className="text-center text-xs text-[#4A5A54]">
                  Please check your delivery information before placing your order.
                </p>

              </form>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">

              <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-[#DDE3D6] lg:sticky lg:top-6">

                <p className="text-xs text-[#C9A961] font-bold uppercase tracking-[0.2em]">
                  Your Purchase
                </p>

                <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D33] mt-2">
                  Order Summary
                </h2>

                <p className="text-sm text-[#4A5A54] mt-2">
                  {totalItems} item(s) in your order
                </p>

                <div className="border-t border-[#DDE3D6] my-6" />

                {/* Products */}
                <div className="space-y-5">

                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3 items-center"
                    >

                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg bg-[#F6F3EA]"
                      />

                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-[#17201D] text-sm">
                          {item.name}
                        </h3>

                        <p className="text-xs text-[#4A5A54] mt-1">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <p className="font-semibold text-[#0F3D33] text-sm whitespace-nowrap">
                        {formatPrice(item.price * item.quantity)}
                      </p>

                    </div>
                  ))}

                </div>

                <div className="border-t border-[#DDE3D6] my-6" />

                {/* Price Details */}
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

                <Link
                  to="/cart"
                  className="block text-center text-[#0F3D33] font-semibold mt-6 hover:text-[#C9A961] transition"
                >
                  ← Back to Cart
                </Link>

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

export default Checkout;
