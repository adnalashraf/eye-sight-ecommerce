
import { useEffect, useMemo, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";
import { getUserById, patchUser } from "../services/authService";
import { createOrder } from "../redux/slice/orderSlice";
import { clearCart } from "../redux/slice/cartSlice";

const MAX_SAVED_ADDRESSES = 3;

const emptyAddress = (user = {}) => ({
  id: "",
  label: "Home",
  name: user.name || "",
  email: user.email || "",
  phone: "",
  street: "",
  city: "",
  state: "",
  pincode: "",
});

const makeAddressId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `address-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function normalizeAddress(address, user = {}, index = 0) {
  if (!address) return null;

  if (typeof address === "string") {
    return {
      ...emptyAddress(user),
      id: makeAddressId(),
      label: index === 0 ? "Home" : `Address ${index + 1}`,
      street: address,
      city: user.city || "",
      state: user.state || "",
      pincode: user.pincode || "",
      phone: user.phone || "",
    };
  }

  return {
    id: String(address.id || makeAddressId()),
    label: address.label || (index === 0 ? "Home" : `Address ${index + 1}`),
    name: address.name || user.name || "",
    email: address.email || user.email || "",
    phone: address.phone || user.phone || "",
    street: address.street || address.address || "",
    city: address.city || user.city || "",
    state: address.state || user.state || "",
    pincode: address.pincode || address.pinCode || user.pincode || "",
  };
}

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { cartItems = [] } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const directPurchase = location.state?.directPurchase || null;
  const isDirectPurchase = Boolean(directPurchase);

  const orderItems = isDirectPurchase
    ? [{ ...directPurchase.product, quantity: Number(directPurchase.quantity) }]
    : cartItems;

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [form, setForm] = useState(() => emptyAddress(user || {}));
  const [editing, setEditing] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [addressLoading, setAddressLoading] = useState(true);
  const [savingAddress, setSavingAddress] = useState(false);
  const [loading, setLoading] = useState(false);

  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === selectedAddressId) || null,
    [addresses, selectedAddressId]
  );

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

  const totalPrice = orderItems.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  );

  const totalItems = orderItems.reduce(
    (total, item) => total + Number(item.quantity),
    0
  );

  // LOAD SAVED ADDRESSES
  useEffect(() => {
    let cancelled = false;

    const loadAddresses = async () => {
      if (!user?.id) {
        setAddressLoading(false);
        return;
      }

      try {
        const savedUser = await getUserById(user.id);

        if (cancelled) return;

        let savedAddresses = Array.isArray(savedUser.addresses)
          ? savedUser.addresses
              .map((address, index) =>
                normalizeAddress(address, savedUser, index)
              )
              .filter(Boolean)
          : [];

        // Migrate the older single-address format.
        if (savedAddresses.length === 0 && savedUser.address) {
          const legacyAddress = normalizeAddress(
            savedUser.address,
            savedUser
          );

          if (legacyAddress) {
            savedAddresses = [legacyAddress];
          }
        }

        setAddresses(savedAddresses);

        if (savedAddresses.length > 0) {
          setSelectedAddressId(savedAddresses[0].id);
          setForm(savedAddresses[0]);
          setEditing(false);
        } else {
          setForm(emptyAddress(savedUser));
          setEditing(true);
        }
      } catch (error) {
        console.error("Failed to load saved addresses:", error);
        toast.error("Unable to load saved addresses. Please try again.");
        setForm(emptyAddress(user));
        setEditing(true);
      } finally {
        if (!cancelled) {
          setAddressLoading(false);
        }
      }
    };

    loadAddresses();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // UPDATE FORM FIELD
  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  // VALIDATE ADDRESS
  const validateAddress = () => {
    if (
      !form.label.trim() ||
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.street.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.pincode.trim()
    ) {
      toast.error("Please fill in all address details.");
      return false;
    }

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error("Please enter a valid 10-digit Indian mobile number.");
      return false;
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      toast.error("Please enter a valid 6-digit PIN code.");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email address.");
      return false;
    }

    return true;
  };

  // ADD NEW ADDRESS
  const handleNewAddress = () => {
    if (addresses.length >= MAX_SAVED_ADDRESSES) {
      toast.error("You can save a maximum of 3 addresses.");
      return;
    }

    setEditingId("");
    setForm(emptyAddress(user || {}));
    setEditing(true);
  };

  // SELECT ADDRESS
  const handleSelectAddress = (address) => {
    setSelectedAddressId(address.id);
    setForm(address);
    setEditingId(address.id);
    setEditing(false);
  };

  // EDIT ADDRESS
  const handleEditAddress = (address) => {
    setSelectedAddressId(address.id);
    setEditingId(address.id);
    setForm(address);
    setEditing(true);
  };

  // SAVE ADDRESS
  const handleSaveAddress = async () => {
    if (!user?.id || savingAddress) return;

    // Allow editing existing addresses.
    // Only new addresses count toward the limit.
    if (!editingId && addresses.length >= MAX_SAVED_ADDRESSES) {
      toast.error(
        "You can save a maximum of 3 addresses. Delete one to add another."
      );
      return;
    }

    if (!validateAddress()) return;

    setSavingAddress(true);

    const addressToSave = {
      ...form,
      id: editingId || makeAddressId(),
      label: form.label.trim(),
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      street: form.street.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
    };

    try {
      const nextAddresses = editingId
        ? addresses.map((address) =>
            address.id === editingId ? addressToSave : address
          )
        : [...addresses, addressToSave];

      await patchUser(user.id, {
        addresses: nextAddresses,
      });

      setAddresses(nextAddresses);
      setSelectedAddressId(addressToSave.id);
      setForm(addressToSave);
      setEditingId(addressToSave.id);
      setEditing(false);

      toast.success(
        editingId
          ? "Address updated successfully!"
          : "Address saved successfully!"
      );
    } catch (error) {
      console.error("Address save failed:", error);
      toast.error("Unable to save this address. Please try again.");
    } finally {
      setSavingAddress(false);
    }
  };

  // DELETE ADDRESS
  const handleDeleteAddress = async (addressId) => {
    if (!user?.id) return;

    const nextAddresses = addresses.filter(
      (address) => address.id !== addressId
    );

    try {
      await patchUser(user.id, {
        addresses: nextAddresses,
      });

      setAddresses(nextAddresses);

      if (selectedAddressId === addressId) {
        const nextSelected = nextAddresses[0] || null;

        setSelectedAddressId(nextSelected?.id || "");
        setForm(nextSelected || emptyAddress(user));
        setEditing(!nextSelected);
        setEditingId(nextSelected?.id || "");
      }

      toast.success("Address deleted.");
    } catch (error) {
      console.error("Address deletion failed:", error);
      toast.error("Unable to delete this address. Please try again.");
    }
  };

  // PLACE ORDER
  const handleCheckout = async (event) => {
    event.preventDefault();

    if (!user?.id) {
      toast.error("Please log in before placing your order.");
      return;
    }

    if (editing) {
      toast.error("Please save the address before placing your order.");
      return;
    }

    if (!selectedAddress) {
      toast.error("Please select a saved delivery address.");
      return;
    }

    if (orderItems.length === 0) {
      toast.error("There are no products to checkout.");
      return;
    }

    const invalidItem = orderItems.find((item) => {
      const quantity = Number(item.quantity);
      const stock = Number(item.stock);

      return (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > stock
      );
    });

    if (invalidItem) {
      toast.error(
        `${invalidItem.name} does not have enough stock available.`
      );
      return;
    }

    if (loading) return;

    setLoading(true);

    const orderData = {
      userId: user.id,
      customerName: selectedAddress.name,
      email: selectedAddress.email,
      phone: selectedAddress.phone,
      address: selectedAddress.street,
      city: selectedAddress.city,
      state: selectedAddress.state,
      pincode: selectedAddress.pincode,
      deliveryAddress: { ...selectedAddress },
      items: orderItems,
      totalAmount: totalPrice,
      status: "Placed",
      orderDate: new Date().toISOString(),
      purchaseType: isDirectPurchase ? "Direct Buy" : "Cart",
    };

    try {
      await dispatch(createOrder(orderData)).unwrap();

      if (!isDirectPurchase) {
        await dispatch(clearCart(user.id)).unwrap();
      }

      toast.success("Your order has been placed successfully!");

      navigate("/", {
        replace: true,
      });
    } catch (error) {
      console.error("Checkout error:", error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message ||
              "Unable to complete checkout. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // EMPTY CHECKOUT
  if (!addressLoading && orderItems.length === 0) {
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
              No Products to Checkout
            </h1>

            <p className="text-[#4A5A54] mt-3">
              Select a product using Buy Now or add products to your cart.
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

          {/* CHECKOUT HEADER */}
          <div className="mb-8">
            <p className="text-[#C9A961] text-sm font-semibold uppercase tracking-[0.2em]">
              Eye Sight Shopping
            </p>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#0F3D33] mt-2">
              Checkout
            </h1>

            <p className="text-[#4A5A54] mt-2">
              Choose one of your saved delivery addresses or add a new one.
            </p>

            <div className="inline-flex items-center gap-2 mt-4 rounded-full bg-[#DDE3D6] px-4 py-2 text-sm font-semibold text-[#0F3D33]">
              {isDirectPurchase
                ? "⚡ Direct Purchase"
                : "🛒 Cart Checkout"}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* SHIPPING DETAILS */}
            <div className="lg:col-span-2 bg-white p-5 sm:p-8 rounded-2xl shadow-sm border border-[#DDE3D6]">

              <p className="text-xs text-[#C9A961] font-bold uppercase tracking-[0.2em]">
                Shipping Details
              </p>

              <h2 className="text-xl sm:text-2xl font-bold text-[#0F3D33] mt-2">
                Saved Delivery Addresses
              </h2>

              <p className="text-sm text-[#4A5A54] mt-2 mb-6">
                Save up to 3 delivery addresses and choose where each order should be delivered.
              </p>

              {/* ADDRESS COUNT */}
              <div className="mb-5 inline-flex items-center rounded-full bg-[#DDE3D6] px-4 py-2 text-sm font-semibold text-[#0F3D33]">
                {addresses.length} / {MAX_SAVED_ADDRESSES} addresses saved
              </div>

              {addressLoading ? (
                <div className="py-10 text-center text-[#4A5A54]">
                  Loading your saved addresses...
                </div>
              ) : (
                <>
                  {/* SAVED ADDRESS CARDS */}
                  {addresses.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      {addresses.map((address) => (
                        <div
                          key={address.id}
                          className={`rounded-xl border-2 p-4 transition ${
                            selectedAddressId === address.id
                              ? "border-[#0F3D33] bg-[#F6F3EA]/70"
                              : "border-[#DDE3D6] bg-white"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectAddress(address)
                            }
                            className="w-full text-left"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-bold text-[#0F3D33]">
                                {address.label}
                              </span>

                              <span className="text-xs font-semibold text-[#C9A961]">
                                {selectedAddressId === address.id
                                  ? "✓ Selected"
                                  : "Select"}
                              </span>
                            </div>

                            <p className="text-sm font-semibold text-[#17201D] mt-2">
                              {address.name}
                            </p>

                            <p className="text-sm text-[#4A5A54] mt-1">
                              {address.street}, {address.city},{" "}
                              {address.state} - {address.pincode}
                            </p>

                            <p className="text-xs text-[#4A5A54] mt-2">
                              {address.phone}
                            </p>
                          </button>

                          {/* EDIT AND DELETE */}
                          <div className="flex gap-3 mt-4 pt-3 border-t border-[#DDE3D6]">
                            <button
                              type="button"
                              onClick={() =>
                                handleEditAddress(address)
                              }
                              className="text-sm font-semibold text-[#0F3D33] hover:text-[#A8873F]"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteAddress(address.id)
                              }
                              className="text-sm font-semibold text-red-600 hover:text-red-700"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ADD ADDRESS BUTTON */}
                  <button
                    type="button"
                    onClick={handleNewAddress}
                    disabled={
                      addresses.length >= MAX_SAVED_ADDRESSES
                    }
                    className="w-full border-2 border-dashed border-[#C9A961] text-[#0F3D33] font-bold py-3 rounded-lg hover:bg-[#F6F3EA] transition mb-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white"
                  >
                    + Add New Address
                  </button>

                  {addresses.length >= MAX_SAVED_ADDRESSES && (
                    <p className="text-sm text-[#4A5A54] mb-6">
                      You have reached the 3-address limit. Delete a saved address to add a new one.
                    </p>
                  )}

                  {addresses.length < MAX_SAVED_ADDRESSES && (
                    <div className="mb-6" />
                  )}

                  {/* ADDRESS FORM */}
                  {editing && (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        handleSaveAddress();
                      }}
                      className="space-y-5 border border-[#DDE3D6] rounded-xl p-4 sm:p-6"
                    >
                      <div>
                        <h3 className="text-lg font-bold text-[#0F3D33]">
                          {editingId
                            ? "Edit Address"
                            : "Add a New Address"}
                        </h3>

                        <p className="text-xs text-[#4A5A54] mt-1">
                          Example labels: Home, Work, Parents' Home or Other.
                        </p>
                      </div>

                      <div>
                        <label className={labelClass}>
                          Address Label
                        </label>

                        <input
                          value={form.label}
                          onChange={(event) =>
                            updateField("label", event.target.value)
                          }
                          placeholder="Home / Work / Other"
                          maxLength={30}
                          required
                          className={inputClass}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className={labelClass}>
                            Full Name
                          </label>

                          <input
                            value={form.name}
                            onChange={(event) =>
                              updateField("name", event.target.value)
                            }
                            placeholder="Enter your full name"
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
                            value={form.email}
                            onChange={(event) =>
                              updateField("email", event.target.value)
                            }
                            placeholder="Enter your email"
                            required
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>
                          Phone Number
                        </label>

                        <input
                          type="tel"
                          inputMode="numeric"
                          value={form.phone}
                          onChange={(event) =>
                            updateField(
                              "phone",
                              event.target.value
                                .replace(/\D/g, "")
                                .slice(0, 10)
                            )
                          }
                          placeholder="10-digit mobile number"
                          maxLength={10}
                          required
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Full Delivery Address
                        </label>

                        <textarea
                          value={form.street}
                          onChange={(event) =>
                            updateField("street", event.target.value)
                          }
                          placeholder="House number, street, area and landmark"
                          rows={3}
                          maxLength={300}
                          required
                          className={`${inputClass} resize-none`}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                          <label className={labelClass}>
                            City
                          </label>

                          <input
                            value={form.city}
                            onChange={(event) =>
                              updateField("city", event.target.value)
                            }
                            placeholder="Enter your city"
                            maxLength={60}
                            required
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className={labelClass}>
                            State
                          </label>

                          <input
                            value={form.state}
                            onChange={(event) =>
                              updateField("state", event.target.value)
                            }
                            placeholder="Enter your state"
                            maxLength={60}
                            required
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>
                          PIN Code
                        </label>

                        <input
                          inputMode="numeric"
                          value={form.pincode}
                          onChange={(event) =>
                            updateField(
                              "pincode",
                              event.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6)
                            )
                          }
                          placeholder="6-digit PIN code"
                          maxLength={6}
                          required
                          className={inputClass}
                        />
                      </div>

                      {/* SAVE AND CANCEL */}
                      <div className="flex flex-col sm:flex-row gap-3">
                        <button
                          type="submit"
                          disabled={savingAddress || loading}
                          className="flex-1 bg-[#C9A961] text-[#0F3D33] font-bold py-3 rounded-lg hover:bg-[#D8BC78] transition disabled:opacity-50"
                        >
                          {savingAddress
                            ? "Saving..."
                            : "Save Address"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (editingId) {
                              const current = addresses.find(
                                (item) => item.id === editingId
                              );

                              if (current) {
                                setForm(current);
                                setSelectedAddressId(current.id);
                                setEditing(false);
                                return;
                              }
                            }

                            setEditing(false);
                            setForm(
                              selectedAddress || emptyAddress(user)
                            );
                          }}
                          className="flex-1 border border-[#DDE3D6] text-[#0F3D33] font-semibold py-3 rounded-lg hover:bg-[#F6F3EA]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {/* SELECTED ADDRESS MESSAGE */}
                  {!editing && selectedAddress && (
                    <div className="rounded-xl bg-[#DDE3D6]/60 p-4 text-sm text-[#0F3D33]">
                      <span className="font-bold">
                        ✓ Delivery address selected:
                      </span>{" "}
                      {selectedAddress.label}. Your order will be delivered here.
                    </div>
                  )}
                </>
              )}

              {/* PLACE ORDER BUTTON */}
              <form
                onSubmit={handleCheckout}
                className="mt-6 border-t border-[#DDE3D6] pt-5"
              >
                <button
                  type="submit"
                  disabled={
                    loading ||
                    savingAddress ||
                    addressLoading ||
                    editing ||
                    !selectedAddress
                  }
                  className="w-full bg-[#0F3D33] text-white font-bold py-4 rounded-lg hover:bg-[#0A2B24] transition disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {loading
                    ? "Placing Your Order..."
                    : `Place Order • ${formatPrice(totalPrice)}`}
                </button>

                <p className="text-center text-xs text-[#4A5A54] mt-3">
                  Please confirm your selected delivery address before placing your order.
                </p>
              </form>
            </div>

            {/* ORDER SUMMARY */}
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

                {/* PRODUCTS */}
                <div className="space-y-5">
                  {orderItems.map((item, index) => (
                    <div
                      key={`${item.id}-${index}`}
                      className="flex gap-3 items-center"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src =
                            "https://placehold.co/100x100/FFFFFF/0F3D33?text=Eye+Sight";
                        }}
                        className="w-16 h-16 object-contain rounded-lg bg-[#F6F3EA]"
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
                        {formatPrice(
                          Number(item.price) * Number(item.quantity)
                        )}
                      </p>
                    </div>
                  ))}
                </div>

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

                {!isDirectPurchase && (
                  <Link
                    to="/cart"
                    className="block text-center text-[#0F3D33] font-semibold mt-6 hover:text-[#C9A961] transition"
                  >
                    ← Back to Cart
                  </Link>
                )}

                {isDirectPurchase && (
                  <Link
                    to={`/product/${directPurchase.product.id}`}
                    className="block text-center text-[#0F3D33] font-semibold mt-6 hover:text-[#C9A961] transition"
                  >
                    ← Back to Product
                  </Link>
                )}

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
