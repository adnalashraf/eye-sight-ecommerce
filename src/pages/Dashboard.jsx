
import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";
import { fetchOrders } from "../redux/slice/orderSlice";
import { getUserById, patchUser } from "../services/authService";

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
  pincode: ""
});

const makeAddressId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `address-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Convert old and new address formats into one consistent format.
const normalizeAddresses = (savedUser) => {
  const rawAddresses = Array.isArray(savedUser.addresses)
    ? savedUser.addresses
    : [];

  if (rawAddresses.length > 0) {
    return rawAddresses.filter(Boolean).map((address, index) => {
      if (typeof address === "string") {
        return {
          ...emptyAddress(savedUser),
          id: `legacy-${index}`,
          label: index === 0 ? "Home" : `Address ${index + 1}`,
          street: address,
          city: savedUser.city || "",
          state: savedUser.state || "",
          pincode: savedUser.pincode || "",
          phone: savedUser.phone || ""
        };
      }

      return {
        id: String(address.id || `address-${index}`),
        label: address.label || `Address ${index + 1}`,
        name: address.name || savedUser.name || "",
        email: address.email || savedUser.email || "",
        phone: address.phone || savedUser.phone || "",
        street: address.street || address.address || "",
        city: address.city || "",
        state: address.state || "",
        pincode: address.pincode || address.pinCode || ""
      };
    });
  }

  // Support the old single-address format.
  if (savedUser.address) {
    return [{
      ...emptyAddress(savedUser),
      id: "legacy-address",
      label: "Home",
      street: savedUser.address,
      city: savedUser.city || "",
      state: savedUser.state || "",
      pincode: savedUser.pincode || "",
      phone: savedUser.phone || ""
    }];
  }

  return [];
};

function Dashboard() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const {
    orders = [],
    loading,
    error
  } = useSelector((state) => state.orders);

  const [addresses, setAddresses] = useState([]);
  const [addressLoading, setAddressLoading] = useState(true);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);
  const [form, setForm] = useState(() => emptyAddress(user));

  const currentUserId = user?.id;

  const inputClass =
    "w-full rounded-lg border border-[#DDE3D6] bg-[#F6F3EA]/40 p-3 text-[#17201D] outline-none transition focus:border-[#C9A961] focus:ring-2 focus:ring-[#C9A961]/20";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#0F3D33]";

  // FETCH ORDERS
  useEffect(() => {
    if (currentUserId) {
      dispatch(fetchOrders(currentUserId));
    }
  }, [dispatch, currentUserId]);

  // FETCH ADDRESSES
  useEffect(() => {
    let cancelled = false;

    const loadAddresses = async () => {
      if (!currentUserId) {
        setAddresses([]);
        setAddressLoading(false);
        return;
      }

      setAddressLoading(true);

      try {
        const savedUser = await getUserById(currentUserId);

        if (cancelled) return;

        setAddresses(normalizeAddresses(savedUser));
      } catch (err) {
        console.error("Address loading failed:", err);

        if (!cancelled) {
          toast.error("Unable to load saved addresses.");
          setAddresses([]);
        }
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
  }, [currentUserId]);

  // ORDER ERROR
  useEffect(() => {
    if (error) {
      toast.error("Unable to load your orders. Please try again.");
    }
  }, [error]);

  // UPDATE FORM
  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  // ADD ADDRESS
  const handleNewAddress = () => {
    if (addresses.length >= MAX_SAVED_ADDRESSES) {
      toast.error("You can save a maximum of 3 addresses.");
      return;
    }

    setEditingId("");
    setForm(emptyAddress(user));
    setShowAddressForm(true);
  };

  // EDIT ADDRESS
  const handleEditAddress = (address) => {
    setEditingId(String(address.id));
    setForm({ ...address });
    setShowAddressForm(true);

    // Bring the form into view.
    setTimeout(() => {
      document.getElementById("address-form")?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    }, 100);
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

    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return false;
    }

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      toast.error("Please enter a valid 6-digit PIN code.");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email address.");
      return false;
    }

    return true;
  };

  // SAVE ADDRESS
  const handleSaveAddress = async (event) => {
    event.preventDefault();

    if (!currentUserId || savingAddress) return;
    if (!validateAddress()) return;

    setSavingAddress(true);

    const isEditing = Boolean(editingId);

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
      pincode: form.pincode.trim()
    };

    try {
      // Always fetch the latest server data.
      const latestUser = await getUserById(currentUserId);
      const latestAddresses = normalizeAddresses(latestUser);

      let nextAddresses;

      if (isEditing) {
        const addressExists = latestAddresses.some(
          (address) => String(address.id) === String(editingId)
        );

        if (!addressExists) {
          toast.error("Address not found. Please refresh and try again.");
          return;
        }

        nextAddresses = latestAddresses.map((address) =>
          String(address.id) === String(editingId)
            ? addressToSave
            : address
        );
      } else {
        if (latestAddresses.length >= MAX_SAVED_ADDRESSES) {
          toast.error("You can save a maximum of 3 addresses.");
          setAddresses(latestAddresses);
          return;
        }

        nextAddresses = [...latestAddresses, addressToSave];
      }

      await patchUser(currentUserId, {
        addresses: nextAddresses
      });

      setAddresses(nextAddresses);
      setShowAddressForm(false);
      setEditingId("");
      setForm(emptyAddress(user));

      toast.success(
        isEditing
          ? "Address updated successfully!"
          : "Address added successfully!"
      );
    } catch (err) {
      console.error("Address save failed:", err);
      toast.error("Unable to save address. Please try again.");
    } finally {
      setSavingAddress(false);
    }
  };

  // DELETE ADDRESS
  const deleteAddress = async (addressId) => {
    if (!currentUserId) return;

    try {
      const latestUser = await getUserById(currentUserId);
      const latestAddresses = normalizeAddresses(latestUser);

      const nextAddresses = latestAddresses.filter(
        (address) => String(address.id) !== String(addressId)
      );

      if (nextAddresses.length === latestAddresses.length) {
        toast.error("Address not found.");
        return;
      }

      await patchUser(currentUserId, {
        addresses: nextAddresses
      });

      setAddresses(nextAddresses);

      if (String(editingId) === String(addressId)) {
        setShowAddressForm(false);
        setEditingId("");
        setForm(emptyAddress(user));
      }

      toast.success("Address deleted successfully!");
    } catch (err) {
      console.error("Address deletion failed:", err);
      toast.error("Unable to delete address.");
    }
  };

  // TOAST CONFIRMATION INSTEAD OF WINDOW.CONFIRM
  const handleDeleteAddress = (addressId) => {
    toast.custom(
      (t) => (
        <div className="w-full max-w-sm rounded-xl border border-[#DDE3D6] bg-white p-5 shadow-xl">
          <h3 className="font-bold text-[#0F3D33]">
            Delete this address?
          </h3>

          <p className="mt-2 text-sm text-[#4A5A54]">
            Are you sure you want to delete this saved address?
          </p>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              className="flex-1 rounded-lg border border-[#DDE3D6] px-4 py-2 text-sm font-semibold text-[#0F3D33] hover:bg-[#F6F3EA]"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={async () => {
                toast.dismiss(t.id);
                await deleteAddress(addressId);
              }}
              className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
        position: "top-center"
      }
    );
  };

  // CANCEL FORM
  const handleCancelAddress = () => {
    setShowAddressForm(false);
    setEditingId("");
    setForm(emptyAddress(user));
  };

  // RETRY ORDERS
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

          {/* WELCOME SECTION */}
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

          {/* STATISTICS */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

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

          {/* ACCOUNT INFORMATION */}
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
                <p className="text-sm text-[#4A5A54]">Full Name</p>
                <p className="mt-2 break-words font-semibold text-[#17201D]">
                  {user?.name || "Not available"}
                </p>
              </div>

              <div className="rounded-xl bg-[#F6F3EA] p-5">
                <p className="text-sm text-[#4A5A54]">Email Address</p>
                <p className="mt-2 break-words font-semibold text-[#17201D]">
                  {user?.email || "Not available"}
                </p>
              </div>
            </div>
          </div>

          {/* SAVED ADDRESSES */}
          <div className="mb-8 rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm sm:p-8">

            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A961]">
                  Delivery Information
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#0F3D33]">
                  Saved Addresses
                </h2>

                <p className="mt-1 text-sm text-[#4A5A54]">
                  Manage your delivery addresses.
                </p>
              </div>

              <span className="w-fit rounded-full bg-[#DDE3D6] px-4 py-2 text-sm font-semibold text-[#0F3D33]">
                {addresses.length} / 3 Saved
              </span>
            </div>

            {addressLoading ? (
              <p className="py-10 text-center text-[#4A5A54]">
                Loading your saved addresses...
              </p>
            ) : (
              <>
                {/* ADDRESS CARDS */}
                {addresses.length > 0 ? (
                  <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {addresses.map((address, index) => (
                      <div
                        key={address.id}
                        className="rounded-xl border-2 border-[#DDE3D6] bg-white p-5 transition hover:border-[#C9A961]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">📍</span>
                            <h3 className="font-bold text-[#0F3D33]">
                              {address.label}
                            </h3>
                          </div>

                          {index === 0 && (
                            <span className="rounded-full bg-[#DDE3D6] px-3 py-1 text-xs font-semibold text-[#0F3D33]">
                              Default
                            </span>
                          )}
                        </div>

                        <div className="mt-4 space-y-2">
                          <p className="font-semibold text-[#17201D]">
                            {address.name}
                          </p>

                          <p className="text-sm leading-6 text-[#4A5A54]">
                            {address.street}
                          </p>

                          <p className="text-sm text-[#4A5A54]">
                            {[address.city, address.state].filter(Boolean).join(", ")}
                            {address.pincode && ` - ${address.pincode}`}
                          </p>

                          <p className="text-sm text-[#4A5A54]">
                            Phone: {address.phone}
                          </p>

                          <p className="break-all text-sm text-[#4A5A54]">
                            Email: {address.email}
                          </p>
                        </div>

                        {/* ADDRESS ACTIONS */}
                        <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-[#DDE3D6] pt-4">
                          <button
                            type="button"
                            onClick={() => handleEditAddress(address)}
                            className="text-sm font-semibold text-[#0F3D33] hover:text-[#C9A961]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(address.id)}
                            className="text-sm font-semibold text-red-600 hover:text-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mb-6 rounded-xl bg-[#F6F3EA] px-5 py-10 text-center">
                    <span className="text-4xl">📍</span>

                    <h3 className="mt-3 font-bold text-[#0F3D33]">
                      No Saved Addresses
                    </h3>

                    <p className="mt-2 text-sm text-[#4A5A54]">
                      Add your delivery address to make checkout easier.
                    </p>
                  </div>
                )}

                {/* ADD ADDRESS BUTTON */}
                {!showAddressForm && (
                  <button
                    type="button"
                    onClick={handleNewAddress}
                    disabled={addresses.length >= MAX_SAVED_ADDRESSES}
                    className="w-full rounded-lg border-2 border-dashed border-[#C9A961] py-3 font-bold text-[#0F3D33] transition hover:bg-[#F6F3EA] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    + Add New Address
                  </button>
                )}

                {addresses.length >= MAX_SAVED_ADDRESSES && !showAddressForm && (
                  <p className="mt-3 text-center text-sm text-[#4A5A54]">
                    Maximum 3 addresses reached. Delete an address to add another.
                  </p>
                )}

                {/* ADD / EDIT FORM */}
                {showAddressForm && (
                  <form
                    id="address-form"
                    onSubmit={handleSaveAddress}
                    className="space-y-5 rounded-xl border border-[#DDE3D6] p-4 sm:p-6"
                  >
                    <div>
                      <h3 className="text-lg font-bold text-[#0F3D33]">
                        {editingId ? "Edit Address" : "Add New Address"}
                      </h3>

                      <p className="mt-1 text-sm text-[#4A5A54]">
                        Enter your delivery details below.
                      </p>
                    </div>

                    <div>
                      <label className={labelClass}>Address Label</label>
                      <input
                        value={form.label}
                        onChange={(e) => updateField("label", e.target.value)}
                        placeholder="Home / Work / Other"
                        maxLength={30}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>Full Name</label>
                        <input
                          value={form.name}
                          onChange={(e) => updateField("name", e.target.value)}
                          placeholder="Enter full name"
                          maxLength={60}
                          required
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Email Address</label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => updateField("email", e.target.value)}
                          placeholder="Enter email"
                          required
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Phone Number</label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        value={form.phone}
                        onChange={(e) =>
                          updateField(
                            "phone",
                            e.target.value.replace(/\D/g, "").slice(0, 10)
                          )
                        }
                        placeholder="10-digit mobile number"
                        maxLength={10}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Full Delivery Address</label>
                      <textarea
                        value={form.street}
                        onChange={(e) => updateField("street", e.target.value)}
                        placeholder="House number, street, area and landmark"
                        rows={3}
                        maxLength={300}
                        required
                        className={`${inputClass} resize-none`}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>City</label>
                        <input
                          value={form.city}
                          onChange={(e) => updateField("city", e.target.value)}
                          placeholder="Enter city"
                          required
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>State</label>
                        <input
                          value={form.state}
                          onChange={(e) => updateField("state", e.target.value)}
                          placeholder="Enter state"
                          required
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>PIN Code</label>
                      <input
                        inputMode="numeric"
                        value={form.pincode}
                        onChange={(e) =>
                          updateField(
                            "pincode",
                            e.target.value.replace(/\D/g, "").slice(0, 6)
                          )
                        }
                        placeholder="6-digit PIN code"
                        maxLength={6}
                        required
                        className={inputClass}
                      />
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="submit"
                        disabled={savingAddress}
                        className="flex-1 rounded-lg bg-[#C9A961] py-3 font-bold text-[#0F3D33] transition hover:bg-[#D8BC78] disabled:opacity-50"
                      >
                        {savingAddress
                          ? "Saving..."
                          : editingId
                            ? "Update Address"
                            : "Save Address"}
                      </button>

                      <button
                        type="button"
                        onClick={handleCancelAddress}
                        disabled={savingAddress}
                        className="flex-1 rounded-lg border border-[#DDE3D6] py-3 font-semibold text-[#0F3D33] hover:bg-[#F6F3EA]"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>

          {/* QUICK ACCESS */}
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
                <h3 className="mt-4 font-bold text-[#0F3D33]">My Orders</h3>
                <p className="mt-2 text-sm text-[#4A5A54]">
                  View and track your purchases.
                </p>
              </Link>

              <Link
                to="/wishlist"
                className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-3xl">❤️</span>
                <h3 className="mt-4 font-bold text-[#0F3D33]">My Wishlist</h3>
                <p className="mt-2 text-sm text-[#4A5A54]">
                  Find your saved eyewear.
                </p>
              </Link>

              <Link
                to="/"
                className="rounded-2xl border border-[#DDE3D6] bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="text-3xl">🛍️</span>
                <h3 className="mt-4 font-bold text-[#0F3D33]">Shop Products</h3>
                <p className="mt-2 text-sm text-[#4A5A54]">
                  Explore our latest collection.
                </p>
              </Link>
            </div>
          </div>

          {/* RECENT ORDERS */}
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
                  className="mt-4 rounded-lg bg-[#0F3D33] px-6 py-2 font-semibold text-white hover:bg-[#0A2B24]"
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
                          ? new Date(order.orderDate).toLocaleDateString("en-IN")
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
