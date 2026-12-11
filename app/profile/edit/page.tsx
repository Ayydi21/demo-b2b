"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function EditProfilePage() {
  const router = useRouter();

  const [loading, setLoading] =
    useState(false);

  const [
    pageLoading,
    setPageLoading,
  ] = useState(true);

  const [form, setForm] =
    useState({
      firstName: "",

      lastName: "",

      phone: "",

      alternatePhone: "",

      companyName: "",

      gstNumber: "",

      businessType: "",

      city: "",

      state: "",
    });

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const response =
        await fetch(
          "/api/profile"
        );

      const data =
        await response.json();

      setForm({
        firstName:
          data.firstName || "",

        lastName:
          data.lastName || "",

        phone:
          data.phone || "",

        alternatePhone:
          data.alternatePhone || "",

        companyName:
          data.companyName ||
          "",

        gstNumber:
          data.gstNumber || "",

        businessType:
          data.businessType ||
          "",

        city:
          data.city || "",

        state:
          data.state || "",
      });
    } catch (error) {
      console.error(error);

      showError(
        "Failed to load profile"
      );
    } finally {
      setPageLoading(false);
    }
  }

  async function handleSave() {
    try {
      setLoading(true);

      const response =
        await fetch(
          "/api/profile",
          {
            method: "PUT",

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

      showSuccess(
        "Profile updated ✅"
      );

      router.push(
        "/profile"
      );
    } catch (error: any) {
      showError(
        error.message ||
          "Update failed"
      );
    } finally {
      setLoading(false);
    }
  }

  if (pageLoading) {
    return (
      <div className="p-10">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-10">
      <h1 className="text-4xl font-bold mb-8">
        Edit Profile
      </h1>

      <div className="bg-white rounded-xl shadow p-8 space-y-4">

        <input
          className="border p-3 w-full rounded"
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
          className="border p-3 w-full rounded"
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
          className="border p-3 w-full rounded"
          placeholder="Phone Number"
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
          className="border p-3 w-full rounded"
          placeholder="Alternate Phone Number"  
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
          className="border p-3 w-full rounded"
          placeholder="Company Name"
          value={
            form.companyName
          }
          onChange={(e) =>
            setForm({
              ...form,
              companyName:
                e.target.value,
            })
          }
        />

        <input
          className="border p-3 w-full rounded"
          placeholder="GST Number"
          value={
            form.gstNumber
          }
          onChange={(e) =>
            setForm({
              ...form,
              gstNumber:
                e.target.value,
            })
          }
        />

        <select
          className="border p-3 w-full rounded"
          value={
            form.businessType
          }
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
          className="border p-3 w-full rounded"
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
          className="border p-3 w-full rounded"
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

        <div className="flex gap-3 pt-4">

          <button
            onClick={
              handleSave
            }
            disabled={
              loading
            }
            className="bg-green-600 text-white px-6 py-3 rounded-lg"
          >
            {loading
              ? "Saving..."
              : "Save Changes"}
          </button>

          <button
            onClick={() =>
              router.push(
                "/profile"
              )
            }
            className="bg-gray-500 text-white px-6 py-3 rounded-lg"
          >
            Cancel
          </button>

        </div>
      </div>
    </div>
  );
}