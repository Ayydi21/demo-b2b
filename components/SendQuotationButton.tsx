"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function SendQuotationButton({
  quotationId,
}: {
  quotationId: string;
}) {
  const router =
    useRouter();

  const [loading, setLoading] =
    useState(false);

  async function sendQuotation() {
    try {
      setLoading(true);

      const response =
        await fetch(
          `/api/admin/quotations/${quotationId}/send`,
          {
            method: "POST",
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
        "Quotation emailed successfully ✅"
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
    <button
      onClick={
        sendQuotation
      }
      disabled={
        loading
      }
      className="bg-green-600 text-white px-6 py-3 rounded-lg"
    >
      {loading
        ? "Sending..."
        : "📧 Send Quotation"}
    </button>
  );
}