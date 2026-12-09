"use client";

import { useState } from "react";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function CreateEnquiryButton() {
  const [loading, setLoading] =
    useState(false);

  const handleCreateEnquiry =
    async () => {
      try {
        setLoading(true);

        const response =
          await fetch(
            "/api/wishlist/create-enquiry",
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
          "Enquiry Created ✅"
        );

        setTimeout(() => {
          window.location.href =
            "/enquiry";
        }, 1000);
      } catch (error: any) {
        showError(
          error.message ||
            "Failed to create enquiry"
        );
      } finally {
        setLoading(false);
      }
    };

  return (
    <button
      onClick={
        handleCreateEnquiry
      }
      disabled={loading}
      className="
        bg-orange-600
        hover:bg-orange-700
        text-white
        px-4
        py-2
        rounded-lg
        disabled:opacity-50
      "
    >
      {loading
        ? "Creating..."
        : "📋 Create Enquiry"}
    </button>
  );
}