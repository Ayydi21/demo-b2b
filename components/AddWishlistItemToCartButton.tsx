"use client";

import { useCartStore } from "@/store/cartStore";
import toast from "react-hot-toast";

import { useSession } from "next-auth/react";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function AddWishlistItemToCartButton({
  product,
}: any) {
  const { data: session } =
    useSession();

  const isAdmin =
    (session?.user as any)?.role ===
    "ADMIN";

  const addItem = useCartStore(
    (state) => state.addItem
  );

  const handleAddToCart = () => {
    if (isAdmin) {
      toast.dismiss();

toast.error(
        "Admins cannot use cart"
      );
      return;
    }

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
    });
    toast.dismiss();
    showSuccess(
      "Added To Cart 🛒"
    );
  };

  if (isAdmin) {
    return null;
  }

  return (
    <button
      onClick={handleAddToCart}
      className="bg-yellow-500 hover:bg-yellow-600 text-black px-5 py-2 rounded-lg"
    >
      Add To Cart
    </button>
  );
}