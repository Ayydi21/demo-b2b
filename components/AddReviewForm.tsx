"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";

export default function AddReviewForm({
  productId,
}: {
  productId: string;
}) {

  const { data: session } = useSession();
  
  const [rating, setRating] =
    useState(5);

  const [comment, setComment] =
    useState("");

  const submitReview = async () => {
    await fetch("/api/reviews", {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify({
        rating,
        comment,
        productId,

        userId: (session?.user as any)?.id,
      }),
    });

    window.location.reload();
  };

  return (
    <div className="mt-6 border rounded-lg p-4">
      <h3 className="font-bold mb-4">
        Write a Review
      </h3>

      <select
        value={rating}
        onChange={(e) =>
          setRating(Number(e.target.value))
        }
        className="border p-2 rounded"
      >
        <option value={5}>★★★★★</option>
        <option value={4}>★★★★☆</option>
        <option value={3}>★★★☆☆</option>
        <option value={2}>★★☆☆☆</option>
        <option value={1}>★☆☆☆☆</option>
      </select>

      <textarea
        value={comment}
        onChange={(e) =>
          setComment(e.target.value)
        }
        placeholder="Write your review..."
        className="w-full border rounded p-3 mt-4"
      />

      <button
        onClick={submitReview}
        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded"
      >
        Submit Review
      </button>
    </div>
  );
}