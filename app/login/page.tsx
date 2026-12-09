"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

import { showSuccess, showError } from "@/src/lib/toast";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleLogin() {
    try {
      setLoading(true);

      const result =
        await signIn(
          "credentials",
          {
            email,
            password,
            redirect: false,
          }
        );

      if (!result?.ok) {
        showError(
          "Invalid credentials"
        );
        return;
      }

      const response =
        await fetch(
          "/api/auth/session"
        );

      const session =
        await response.json();

      showSuccess(
        "Login successful ✅"
      );

      if (
        session?.user?.role ===
        "ADMIN"
      ) {
        router.push("/admin");
      } else {
        router.push("/");
      }

      router.refresh();
    } catch (error) {
      console.error(error);

      showError(
        "Login failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto p-10">
      <h1 className="text-3xl font-bold mb-6">
        Login
      </h1>

      <input
        className="border p-3 w-full mb-4 rounded"
        placeholder="Email"
        value={email}
        onChange={(e) =>
          setEmail(
            e.target.value
          )
        }
      />

      <input
        type="password"
        className="border p-3 w-full mb-4 rounded"
        placeholder="Password"
        value={password}
        onChange={(e) =>
          setPassword(
            e.target.value
          )
        }
      />

      <button
        className="bg-blue-600 text-white px-4 py-3 rounded w-full disabled:opacity-50"
        onClick={handleLogin}
        disabled={loading}
      >
        {loading
          ? "Logging in..."
          : "Login"}
      </button>

      <div className="mt-6 text-center">
        <p className="text-gray-600">
          Don't have an account?
        </p>

        <Link
          href="/register"
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          Create Account
        </Link>
      </div>
    </div>
  );
}