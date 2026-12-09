"use client";

import { useState } from "react";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function ShareWishlistButton() {
  const [isOpen, setIsOpen] =
    useState(false);

  const [email, setEmail] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleEmailShare =
    async () => {
      if (!email) {
        showError(
          "Enter recipient email"
        );
        return;
      }

      try {
        setLoading(true);

        const response =
          await fetch(
            "/api/wishlist/share-email",
            {
              method: "POST",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                email,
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
          "Wishlist sent successfully ✅"
        );

        setIsOpen(false);
        setEmail("");
      } catch (error: any) {
        showError(
          error.message ||
            "Failed to send wishlist"
        );
      } finally {
        setLoading(false);
      }
    };

  const handleDownloadPdf =
    () => {
      window.open(
        "/api/wishlist/generate-pdf",
        "_blank"
      );
    };

  const handleWhatsAppShare =
    async () => {
      try {
        const response =
          await fetch(
            "/api/wishlist/generate-pdf"
          );

        if (!response.ok) {
          throw new Error(
            "Failed to generate PDF"
          );
        }

        const blob =
          await response.blob();

        const file =
          new File(
            [blob],
            "Wishlist-Catalogue.pdf",
            {
              type:
                "application/pdf",
            }
          );

        if (
          navigator.canShare &&
          navigator.canShare({
            files: [file],
          })
        ) {
          await navigator.share({
            title:
              "Domo Jewellery Wishlist",
            text:
              "Please review my jewellery catalogue.",
            files: [file],
          });

          return;
        }

        // fallback

        const url =
          window.URL.createObjectURL(
            blob
          );

        const link =
          document.createElement(
            "a"
          );

        link.href = url;

        link.download =
          "Wishlist-Catalogue.pdf";

        link.click();

        window.URL.revokeObjectURL(
          url
        );
      } catch (error) {
        console.error(error);

        showError(
          "Unable to share catalogue"
        );
      }
    };

  return (
    <>
      <button
        onClick={() =>
          setIsOpen(true)
        }
        className="
          bg-indigo-600
          text-white
          px-4
          py-2
          rounded-lg
          hover:bg-indigo-700
        "
      >
        📤 Share Wishlist
      </button>

      {isOpen && (
        <div
          className="
            fixed
            inset-0
            bg-black/50
            flex
            items-center
            justify-center
            z-50
          "
        >
          <div
            className="
              bg-white
              rounded-2xl
              p-6
              w-full
              max-w-md
            "
          >
            <h2 className="text-xl font-bold mb-4">
              Share Wishlist
            </h2>

            <div className="space-y-3">

              <button
                onClick={
                  handleDownloadPdf
                }
                className="
                  w-full
                  bg-red-600
                  text-white
                  py-3
                  rounded-lg
                  hover:bg-red-700
                "
              >
                📄 Download PDF
              </button>

              <button
                onClick={
                  handleWhatsAppShare
                }
                className="
                  w-full
                  bg-green-600
                  text-white
                  py-3
                  rounded-lg
                  hover:bg-green-700
                "
              >
                💬 Share WhatsApp
              </button>

              <div className="border-t pt-4">

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(
                      e.target.value
                    )
                  }
                  placeholder="Recipient Email"
                  className="
                    w-full
                    border
                    rounded-lg
                    px-4
                    py-3
                    mb-3
                  "
                />

                <button
                  onClick={
                    handleEmailShare
                  }
                  disabled={loading}
                  className="
                    w-full
                    bg-blue-600
                    text-white
                    py-3
                    rounded-lg
                    hover:bg-blue-700
                    disabled:opacity-50
                  "
                >
                  {loading
                    ? "Sending..."
                    : "📧 Send Email"}
                </button>

              </div>

            </div>

            <button
              onClick={() =>
                setIsOpen(false)
              }
              className="
                mt-4
                text-gray-500
                w-full
              "
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}