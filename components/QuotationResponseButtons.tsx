"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function QuotationResponseButtons({
  quotationId,
}: {
  quotationId: string;
}) {
  const router =
    useRouter();

  const [loading, setLoading] =
    useState(false);

  async function respond(
    action:
      | "ACCEPTED"
      | "REJECTED"
  ) {
    try {
      setLoading(true);

      const response =
        await fetch(
          `/api/quotations/${quotationId}/respond`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              action,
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
        `Quotation ${action.toLowerCase()} ✅`
      );

      router.refresh();
    } catch (error: any) {
      showError(
        error.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex gap-4 mt-6">

      <button
        disabled={loading}
        onClick={() =>
          respond(
            "ACCEPTED"
          )
        }
        className="bg-green-600 text-white px-6 py-3 rounded-lg"
      >
        Accept Quote
      </button>

      <button
        disabled={loading}
        onClick={() =>
          respond(
            "REJECTED"
          )
        }
        className="bg-red-600 text-white px-6 py-3 rounded-lg"
      >
        Reject Quote
      </button>

    </div>
  );
}