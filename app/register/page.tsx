"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import toast from "react-hot-toast";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function Register() {
  const router = useRouter();

  const [loading, setLoading] =
    useState(false);

  const [form, setForm] =
    useState({
      firstName: "",
      lastName: "",

      companyName: "",

      gstNumber: "",

      businessType: "",

      city: "",

      state: "",

      email: "",

      phone: "",

      alternatePhone: "",

      password: "",
    });

  async function register() {
    try {
      setLoading(true);

      const response =
        await fetch(
          "/api/auth/register",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify(
              form
            ),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error
        );
      }

      toast.dismiss();

      showSuccess(
        "OTP sent to your email ✅"
      );

      router.push(
        `/verify-email?email=${encodeURIComponent(
          form.email
        )}`
      );
    } catch (error: any) {
      toast.dismiss();

      showError(
        error.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto p-10">
      <h1 className="text-3xl font-bold mb-2">
        Register
      </h1>

      <p className="text-gray-500 mb-6">
        Create your account
      </p>

      <input
        className="border p-3 w-full mb-3 rounded"
        placeholder="First Name"
        value={
          form.firstName
        }
        onChange={(e) =>
          setForm({
            ...form,
            firstName:
              e.target.value,
          })
        }
      />

      <input
        className="border p-3 w-full mb-3 rounded"
        placeholder="Last Name"
        value={
          form.lastName
        }
        onChange={(e) =>
          setForm({
            ...form,
            lastName:
              e.target.value,
          })
        }
      />

      <input
        className="border p-3 w-full mb-3 rounded"
        placeholder="Company Name"
        value={form.companyName}
        onChange={(e) =>
          setForm({
            ...form,
            companyName:
              e.target.value,
          })
        }
      />

      <input
        className="border p-3 w-full mb-3 rounded"
        placeholder="GST Number"
        value={form.gstNumber}
        onChange={(e) =>
          setForm({
            ...form,
            gstNumber:
              e.target.value,
          })
        }
      />

      <select
        className="border p-3 w-full mb-3 rounded"
        value={form.businessType}
        onChange={(e) =>
          setForm({
            ...form,
            businessType:
              e.target.value,
          })
        }
      >
        <option value="">
          Select Business Type
        </option>

        <option value="Jeweller">
          Jeweller
        </option>

        <option value="Wholesaler">
          Wholesaler
        </option>

        <option value="Retailer">
          Retailer
        </option>

        <option value="Distributor">
          Distributor
        </option>
      </select>

      <input
        className="border p-3 w-full mb-3 rounded"
        placeholder="City"
        value={form.city}
        onChange={(e) =>
          setForm({
            ...form,
            city:
              e.target.value,
          })
        }
      />

      <input
        className="border p-3 w-full mb-3 rounded"
        placeholder="State"
        value={form.state}
        onChange={(e) =>
          setForm({
            ...form,
            state:
              e.target.value,
          })
        }
      />

      <input
        type="email"
        className="border p-3 w-full mb-3 rounded"
        placeholder="Email"
        value={form.email}
        onChange={(e) =>
          setForm({
            ...form,
            email:
              e.target.value,
          })
        }
      />

      <input
        type="tel"
        className="border p-3 w-full mb-3 rounded"
        placeholder="Mobile Number"
        value={form.phone}
        onChange={(e) =>
          setForm({
            ...form,
            phone:
              e.target.value,
          })
        }
      />

      <input
        name="alternatePhone"
        placeholder="Alternative Mobile Number"
        className="border p-3 w-full mb-3 rounded"
        value={form.alternatePhone}
        onChange={(e) =>
          setForm({
            ...form,
            alternatePhone:
              e.target.value,
          })
        }
      />

      <input
        type="password"
        className="border p-3 w-full mb-4 rounded"
        placeholder="Password"
        value={
          form.password
        }
        onChange={(e) =>
          setForm({
            ...form,
            password:
              e.target.value,
          })
        }
      />

      <button
        disabled={loading}
        className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded"
        onClick={register}
      >
        {loading
          ? "Registering..."
          : "Register"}
      </button>
    </div>
  );
}