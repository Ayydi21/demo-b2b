"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import { useEffect, useState } from "react";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mounted, setMounted] =
    useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <SessionProvider>
      {children}

      {mounted && (
        <Toaster
          position="top-center"
          containerStyle={{
            top: 80,
          }}
          toastOptions={{
            duration: 3000,

            style: {
              background: "#111827",
              color: "#fff",
              padding: "16px",
              borderRadius: "12px",
            },

            success: {
              style: {
                background: "#16a34a",
                color: "#fff",
              },
            },

            error: {
              style: {
                background: "#dc2626",
                color: "#fff",
              },
            },
          }}
        />
      )}
    </SessionProvider>
  );
}