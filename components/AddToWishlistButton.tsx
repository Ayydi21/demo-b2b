"use client";

import { useSession } from "next-auth/react";
import toast from "react-hot-toast";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function AddToWishlistButton({
  productId,
}: {
  productId: string;
}) {
  const { data: session } =
    useSession();

  const isAdmin =
    (session?.user as any)?.role ===
    "ADMIN";

  if (isAdmin) {
    return null;
  }

  const addToWishlist = async () => {
    if (!session) {
      toast.dismiss();

toast.error(
        "Please login to add items to wishlist"
      );
      return;
    }

    try {
      const response =
        await fetch(
          "/api/wishlist",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              productId,
            }),
          }
        );

      if (response.ok) {
        toast.dismiss();
        showSuccess(
          "Added to Wishlist ❤️"
        );
      } else {
        let errorMessage =
          "Failed to add to wishlist";

        try {
          const error =
            await response.json();

          errorMessage =
            error?.error ||
            errorMessage;
        } catch {}

        toast.dismiss();

toast.error(
          errorMessage
        );
      }
    } catch (error) {
      console.error(error);

      toast.dismiss();

toast.error(
        "Something went wrong"
      );
    }
  };

  return (
    <button
      onClick={addToWishlist}
      className="
        bg-white/95
        hover:bg-red-50
        border
        shadow-lg
        rounded-full
        w-12
        h-12
        flex
        items-center
        justify-center
        transition
        "
    >
      ❤️
    </button>
  );
}