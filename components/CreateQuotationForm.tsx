"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function CreateQuotationForm({
  enquiryId,

  estimatedTotal,
}: {
  enquiryId: string;

  estimatedTotal: number;
}) {
  const router =
    useRouter();

  const [loading, setLoading] =
    useState(false);

  const [
    grandTotal,
    setGrandTotal,
  ] = useState(
    estimatedTotal
  );

  const [notes, setNotes] =
    useState("");

  async function createQuote() {
    try {
      setLoading(true);

      const response =
        await fetch(
          `/api/admin/enquiries/${enquiryId}/send-quotation`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              enquiryId,

              grandTotal,

              notes,
            }),
          }
        );

      const data =
        await response.json();

        if (!response.ok) {
            throw new Error(
                data.error
            );
        }

        showSuccess(
          "Quotation sent successfully ✅"
        );

      router.push(
        "/admin/quotations"
      );
    } catch (error) {
        console.error(error);
        showError(
        "Failed to create quotation"
        );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl shadow p-6">

      <h2 className="text-2xl font-bold mb-4">
        Create Quotation
      </h2>

      <input
        type="number"
        value={
          grandTotal === 0
            ? ""
            : grandTotal
        }
        onChange={(e) =>
          setGrandTotal(
            Number(
              e.target.value
            ) || 0
          )
        }
        placeholder="Enter Quotation Amount"
        className="w-full border p-3 rounded mb-4"
      />

      <textarea
        rows={5}
        value={notes}
        onChange={(e) =>
          setNotes(
            e.target.value
          )
        }
        className="w-full border p-3 rounded mb-4"
        placeholder="Quotation Notes"
      />

      <button
        onClick={
          createQuote
        }
        disabled={
          loading
        }
        className="bg-green-600 text-white px-6 py-3 rounded"
      >
        {loading
          ? "Sending..."
          : "📧 Generate & Send Quotation"}
      </button>

    </div>
  );
}