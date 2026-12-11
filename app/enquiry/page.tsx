"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

import { useCartStore } from "@/store/cartStore";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function EnquiryPage() {
  const router = useRouter();

  const { data: session } =
    useSession();

  const items = useCartStore(
    (state) => state.items
  );

  const clearCart =
    useCartStore(
      (state) => state.clearCart
    );

  const [notes, setNotes] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  if (!session) {
    return (
      <div className="max-w-3xl mx-auto p-10">
        <h1 className="text-3xl font-bold mb-4">
          Login Required
        </h1>

        <p>
          Please login to send an enquiry.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-10">
        <h1 className="text-3xl font-bold mb-4">
          Enquiry Basket Empty
        </h1>

        <p className="mb-6">
          Add products before sending an enquiry.
        </p>

        <button
          onClick={() =>
            router.push("/products")
          }
          className="bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          Browse Products
        </button>
      </div>
    );
  }

  const handleSubmit =
    async () => {
      try {
        setLoading(true);

        const response =
          await fetch(
            "/api/enquiry",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                items,
                notes,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.error ||
              "Failed to send enquiry"
          );
        }

        showSuccess(
          "Enquiry sent successfully ✅"
        );

        clearCart();

        router.push(
          "/products"
        );
      } catch (error: any) {
        showError(
          error.message ||
            "Failed to send enquiry"
        );
      } finally {
        setLoading(false);
      }
    };

  return (
    <div className="max-w-5xl mx-auto p-10">
      <h1 className="text-4xl font-bold mb-8">
        Send Enquiry
      </h1>

      <div className="bg-white border rounded-xl p-6">

        <h2 className="text-2xl font-semibold mb-6">
          Products Requested
        </h2>

        <div className="space-y-4">
          {items.map(
            (
              item,
              index
            ) => (
              <div
                key={`${item.id}-${index}`}
                className="border rounded-lg p-4"
              >
                <div className="font-semibold">
                  {item.name}
                </div>

                <div className="text-gray-500">
                  Quantity:{" "}
                  {item.quantity}
                </div>
              </div>
            )
          )}
        </div>

        <div className="mt-8">
          <label className="block font-medium mb-2">
            Additional Notes
          </label>

          <textarea
            value={notes}
            onChange={(e) =>
              setNotes(
                e.target.value
              )
            }
            rows={5}
            className="w-full border rounded-lg p-3"
            placeholder="Any special requirements, weight preference, bulk quantity requirements, delivery requirements, etc."
          />
        </div>

        <button
          onClick={
            handleSubmit
          }
          disabled={loading}
          className="mt-6 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
        >
          {loading
            ? "Sending..."
            : "Send Enquiry"}
        </button>
      </div>
    </div>
  );
}