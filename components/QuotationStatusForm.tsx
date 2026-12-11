"use client";

import { useRouter } from "next/navigation";

import { useState } from "react";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function QuotationStatusForm({
  quotationId,
  currentStatus,
}: {
  quotationId: string;
  currentStatus: string;
}) {
  const router =
    useRouter();

  const [status, setStatus] =
    useState(currentStatus);

  const [loading, setLoading] =
    useState(false);

  async function updateStatus() {
    try {
      setLoading(true);

      const response =
        await fetch(
          `/api/admin/quotations/${quotationId}/status`,
          {
            method: "PUT",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              status,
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
        "Status updated ✅"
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
    <div className="bg-white rounded-xl shadow p-6">

      <h2 className="text-xl font-bold mb-4">
        Update Status
      </h2>

      <select
        value={status}
        onChange={(e) =>
          setStatus(
            e.target.value
          )
        }
        className="border p-3 rounded w-full mb-4"
      >
        <option value="DRAFT">
          DRAFT
        </option>

        <option value="SENT">
          SENT
        </option>

        <option value="ACCEPTED">
          ACCEPTED
        </option>

        <option value="REJECTED">
          REJECTED
        </option>
      </select>

      <button
        onClick={
          updateStatus
        }
        disabled={loading}
        className="bg-blue-600 text-white px-5 py-3 rounded-lg"
      >
        {loading
          ? "Updating..."
          : "Update Status"}
      </button>

    </div>
  );
}