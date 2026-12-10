"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

interface Props {
  enquiryId: string;
  totalNetWeight: number;
}

export default function CreateQuotationForm({
  enquiryId,
  totalNetWeight,
}: Props) {
  const router =
    useRouter();

  const [loading, setLoading] =
    useState(false);

  const [
    additionalCharge,
    setAdditionalCharge,
  ] = useState(7);

  const [notes, setNotes] =
    useState("");

  const purityWeight =
    totalNetWeight *
    (92 / 100);

  const grandTotal =
    Number(
      (
        purityWeight +
        (
          purityWeight *
          additionalCharge
        ) /
          100
      ).toFixed(3)
    );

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

      <h2 className="text-2xl font-bold mb-6">
        Create Quotation
      </h2>

      <div className="grid md:grid-cols-2 gap-4 mb-6">

        <div>
          <label className="block text-sm font-medium mb-2">
            Total Net Weight
          </label>

          <input
            type="number"
            value={totalNetWeight}
            disabled
            className="w-full border p-3 rounded bg-gray-100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Rate
          </label>

          <input
            type="number"
            value={92}
            disabled
            className="w-full border p-3 rounded bg-gray-100"
          />
        </div>

      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">
          Additional Percentage
        </label>

        <input
          type="number"
          value={additionalCharge}
          onChange={(e) =>
            setAdditionalCharge(
              Number(
                e.target.value
              ) || 0
            )
          }
          className="w-full border p-3 rounded"
        />
      </div>

      <div className="mb-6 p-4 rounded-lg bg-yellow-50 border border-yellow-200">

        <p className="text-sm text-gray-600">
          Formula
        </p>

        <p className="font-medium">
          (
            {totalNetWeight}
            × 92%
          )
          +
          {additionalCharge}%
        </p>

        <p className="text-2xl font-bold text-amber-700 mt-2">
          ₹ {grandTotal.toFixed(3)}
        </p>

      </div>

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