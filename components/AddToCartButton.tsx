"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";

import { useCartStore } from "@/store/cartStore";

import toast from "react-hot-toast";

import LoginRequiredModal from "@/components/LoginRequiredModal";

import {
  showSuccess,
} from "@/src/lib/toast";

export default function AddToCartButton({
  product,
}: any) {
  const { data: session } =
    useSession();

  const [showLoginModal, setShowLoginModal] =
    useState(false);

  const isAdmin =
    (session?.user as any)?.role ===
    "ADMIN";

  const addItem = useCartStore(
    (state) => state.addItem
  );

  const handleAddToCart = () => {
    if (!session) {
      setShowLoginModal(true);
      return;
    }

    if (isAdmin) {
      toast.dismiss();

      toast.error(
        "Admins cannot add products to enquiry"
      );

      return;
    }

    if (product.stockQty <= 0) {
      toast.dismiss();

      toast.error(
        "Out Of Stock"
      );

      return;
    }

    addItem(product);

    toast.dismiss();

    showSuccess(
      "Added to enquiry list ✅"
    );
  };

  if (isAdmin) {
    return null;
  }

  return (
    <>
      <button
        onClick={handleAddToCart}
        className="
          bg-yellow-500
          hover:bg-yellow-600
          text-black
          font-semibold
          px-4
          py-3
          rounded-lg
        "
      >
        Add To Enquiry
      </button>

      <LoginRequiredModal
        isOpen={showLoginModal}
        onClose={() =>
          setShowLoginModal(false)
        }
        onLogin={() =>
          signIn()
        }
      />
    </>
  );
}