"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cartStore";
import { useRouter } from "next/navigation";
import { useState } from "react";

import LoginPopup from "@/components/LoginPopup";

export default function CartPage() {
  const router = useRouter();

  const { data: session } = useSession();

  const items = useCartStore(
    (state) => state.items
  );

  const removeItem = useCartStore(
    (state) => state.removeItem
  );

  const deleteItem = useCartStore(
    (state) => state.deleteItem
  );

  const [showLoginModal, setShowLoginModal] =
    useState(false);

  const handleCheckout = () => {
    if (!session) {
      setShowLoginModal(true);
      return;
    }

    router.push("/enquiry");
  };

  const addItem = useCartStore(
    (state) => state.addItem
  );

  const updateQuantity = useCartStore(
    (state) => state.updateQuantity
  );


  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 text-center">

        <h1 className="text-4xl font-bold">
          Your Enquiry Basket is Empty
        </h1>

        <Link
          href="/products"
          className="inline-block mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          Continue Shopping
        </Link>

      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      <h1 className="text-4xl font-bold mb-10">
        Enquiry Basket
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">

        <div className="lg:col-span-2">

          {items.map((item, index) => (
            <div
              key={`${item.id}-${index}`}
              className="border rounded-xl p-5 mb-4 bg-white shadow-sm"
            >

              <div className="flex justify-between items-center">

                <div>

                  <h2 className="text-xl font-semibold">
                    {item.name}
                  </h2>

                  <p className="text-blue-600 font-semibold mt-2">
                    Quantity Requested:
                    {" "}
                    {item.quantity}
                  </p>

                  <div className="flex items-center gap-2 mt-3">

                    <button
                      onClick={() =>
                        removeItem(item.id)
                      }
                      className="w-8 h-8 rounded bg-red-500 text-white"
                    >
                      -
                    </button>

                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        updateQuantity(
                          item.id,
                          Number(e.target.value)
                        )
                      }
                      className="w-16 border rounded text-center py-1"
                    />

                    <button
                      onClick={() =>
                        addItem(item)
                      }
                      className="w-8 h-8 rounded bg-green-500 text-white"
                    >
                      +
                    </button>

                  </div>

                </div>

                <button
                  onClick={() =>
                    deleteItem(item.id)
                  }
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
                >
                  Remove
                </button>

              </div>

            </div>
          ))}

        </div>

        <div className="border rounded-xl p-6 shadow bg-white h-fit">

          <h2 className="text-2xl font-bold mb-4">
            Enquiry Summary
          </h2>

          <div className="flex justify-between mb-3">
            <span>Total Items</span>
            <span>{items.length}</span>
          </div>

          <div className="flex justify-between text-xl font-bold mb-6">
            <span>Total Products</span>
            <span>
              {items.length}
            </span>
          </div>

          <button
            onClick={handleCheckout}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700"
          >
            Send Enquiry
          </button>

        </div>

      </div>

      <LoginPopup
        isOpen={showLoginModal}
        onClose={() =>
          setShowLoginModal(false)
        }
      />

    </div>
  );
}
