
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";

import {
  removeFromWishlist,
} from "../redux/slice/wishlistSlice";

import {
  addToCart,
} from "../redux/slice/cartSlice";

function Wishlist() {
  const dispatch = useDispatch();

  const { wishlistItems = [] } = useSelector(
    (state) => state.wishlist
  );

  const handleMoveToCart = (product) => {
    if (Number(product.stock) <= 0) {
      toast.error("This product is currently out of stock.");
      return;
    }

    dispatch(
      addToCart({
        ...product,
        quantity: 1,
      })
    );

    dispatch(removeFromWishlist(product.id));

    toast.success("Product moved to cart!");
  };

  const handleRemove = (id) => {
    dispatch(removeFromWishlist(id));
    toast.success("Product removed from wishlist!");
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-[#F6F3EA] px-4 py-10 sm:px-6 md:py-14">
        <div className="mx-auto max-w-7xl">

          {/* Heading */}
          <div className="mb-10">
            <p className="mb-2 text-sm font-semibold uppercase tracking-[3px] text-[#C9A961]">
              Eye Sight
            </p>

            <h1 className="text-3xl font-bold text-[#0F3D33] sm:text-4xl">
              My Wishlist <span className="text-[#C9A961]">♥</span>
            </h1>

            <p className="mt-3 text-sm text-[#4A5A54] sm:text-base">
              Your favourite eyewear, all in one place.
            </p>
          </div>

          {/* Empty Wishlist */}
          {wishlistItems.length === 0 ? (
            <div className="rounded-2xl border border-[#DDE3D6] bg-white px-5 py-16 text-center shadow-sm">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#DDE3D6] text-5xl">
                ❤️
              </div>

              <h2 className="mt-6 text-2xl font-bold text-[#0F3D33]">
                Your Wishlist is Empty
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#4A5A54]">
                You haven't saved any products yet. Explore our collection and add your favourite eyewear here.
              </p>

              <Link
                to="/"
                className="mt-7 inline-flex rounded-lg bg-[#0F3D33] px-7 py-3 font-semibold text-white transition hover:bg-[#0A2B24]"
              >
                Explore Products
              </Link>

            </div>
          ) : (
            <>
              {/* Wishlist Count */}
              <div className="mb-6 flex items-center justify-between rounded-xl border border-[#DDE3D6] bg-white p-5 shadow-sm">
                <div>
                  <h2 className="font-bold text-[#0F3D33]">
                    Saved Products
                  </h2>

                  <p className="mt-1 text-sm text-[#4A5A54]">
                    {wishlistItems.length}{" "}
                    {wishlistItems.length === 1 ? "item" : "items"} in your wishlist
                  </p>
                </div>

                <span className="text-2xl text-[#C9A961]">❤️</span>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 gap-6 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {wishlistItems.map((item) => (
                  <div
                    key={item.id}
                    className="group overflow-hidden rounded-2xl border border-[#DDE3D6] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >

                    {/* Product Image */}
                    <Link to={`/product/${item.id}`}>
                      <div className="relative h-60 overflow-hidden bg-[#F6F3EA] sm:h-64">

                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-5xl">
                            👓
                          </div>
                        )}

                        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0F3D33] shadow-sm">
                          {item.category || "Eyewear"}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            handleRemove(item.id);
                          }}
                          aria-label={`Remove ${item.name} from wishlist`}
                          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-red-500 shadow-sm transition hover:bg-red-50"
                        >
                          ♥
                        </button>

                      </div>
                    </Link>

                    {/* Product Details */}
                    <div className="p-5">

                      <Link to={`/product/${item.id}`}>
                        <h2 className="min-h-12 text-lg font-bold text-[#0F3D33] transition hover:text-[#C9A961]">
                          {item.name}
                        </h2>
                      </Link>

                      <p className="mt-2 text-xl font-bold text-[#0F3D33]">
                        ₹{Number(item.price).toLocaleString("en-IN")}
                      </p>

                      <p
                        className={`mt-3 text-sm font-medium ${
                          Number(item.stock) <= 0
                            ? "text-red-500"
                            : Number(item.stock) <= 3
                            ? "text-orange-500"
                            : "text-[#0F3D33]"
                        }`}
                      >
                        {Number(item.stock) <= 0
                          ? "Out of Stock"
                          : Number(item.stock) <= 3
                          ? `Only ${item.stock} left`
                          : "In Stock"}
                      </p>

                      {/* Move to Cart */}
                      <button
                        type="button"
                        onClick={() => handleMoveToCart(item)}
                        disabled={Number(item.stock) <= 0}
                        className="mt-5 w-full rounded-lg bg-[#0F3D33] py-3 font-semibold text-white transition hover:bg-[#0A2B24] disabled:cursor-not-allowed disabled:bg-slate-300"
                      >
                        {Number(item.stock) <= 0
                          ? "Out of Stock"
                          : "Move to Cart"}
                      </button>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => handleRemove(item.id)}
                        className="mt-3 w-full py-2 text-sm font-semibold text-red-500 transition hover:text-red-700"
                      >
                        Remove from Wishlist
                      </button>

                    </div>
                  </div>
                ))}

              </div>
            </>
          )}

        </div>
      </div>
    </>
  );
}

export default Wishlist;
