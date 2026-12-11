"use client";

import { useRouter } from "next/navigation";

export default function RemoveWishlistButton({
  wishlistId,
}: {
  wishlistId: string;
}) {
  const router = useRouter();

  const removeItem = async () => {
    await fetch(
      `/api/wishlist/${wishlistId}`,
      {
        method: "DELETE",
      }
    );

    router.refresh();
  };

  return (
    <button
      onClick={removeItem}
      className="bg-red-500 text-white px-4 py-2 rounded-lg"
    >
      Remove
    </button>
  );
}