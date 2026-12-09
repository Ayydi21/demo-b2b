"use client";

import { useState, useEffect } from "react";

export default function PageLoader() {
  const [loading, setLoading] =
    useState(false);

  useEffect(() => {
    const handleClick = (
      e: MouseEvent
    ) => {
      const target =
        e.target as HTMLElement;

      const anchor =
        target.closest("a");

      if (anchor) {
        setLoading(true);
      }
    };

    document.addEventListener(
      "click",
      handleClick
    );

    return () =>
      document.removeEventListener(
        "click",
        handleClick
      );
  }, []);

  useEffect(() => {
    setLoading(false);
  });

  if (!loading) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/30 backdrop-blur-md">

      <div className="bg-white rounded-3xl shadow-2xl px-12 py-10 text-center">

        <div className="relative w-20 h-20 mx-auto">

          <div className="absolute inset-0 rounded-full border-4 border-amber-200" />

          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-amber-500 animate-spin" />

          <div className="absolute inset-0 flex items-center justify-center text-3xl">
            💎
          </div>

        </div>

        <h2 className="mt-5 text-xl font-bold">
          RAJKOS Jewels LLP
        </h2>

        <p className="text-gray-500 mt-2">
          Loading...
        </p>

      </div>

    </div>
  );
}