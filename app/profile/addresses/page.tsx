"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function AddressesPage() {
  const { data: session } =
    useSession();

  const [addresses, setAddresses] =
    useState<any[]>([]);

  const [editingId, setEditingId] =
    useState<string | null>(
      null
    );

  const [deleteId, setDeleteId] =
  useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses =
    async () => {
      try {
        const res =
          await fetch(
            "/api/addresses"
          );

        const data =
          await res.json();

        setAddresses(data);
      } catch (error) {
        console.error(error);

        showError(
          "Failed to load addresses"
        );
      }
    };

  const editAddress = (
    address: any
  ) => {
    setForm({
      fullName:
        address.fullName,
      phone: address.phone,
      addressLine1:
        address.addressLine1,
      addressLine2:
        address.addressLine2 ||
        "",
      city: address.city,
      state: address.state,
      postalCode:
        address.postalCode,
      country:
        address.country,
    });

    setEditingId(address.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteAddress =
  async (id: string) => {
    try {
      const response =
        await fetch(
          `/api/addresses/${id}`,
          {
            method: "DELETE",
          }
        );

      if (!response.ok) {
        throw new Error(
          "Failed to delete address"
        );
      }

      setAddresses((prev) =>
        prev.filter(
          (address) =>
            address.id !== id
        )
      );

      showSuccess(
        "Address deleted ✅"
      );

      setDeleteId(null);
    } catch (error) {
      console.error(error);

      showError(
        "Failed to delete address"
      );
    }
  };

  const resetForm = () => {
    setEditingId(null);

    setForm({
      fullName: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
    });
  };

  const saveAddress = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    try {
      const response =
        await fetch(
          editingId
            ? `/api/addresses/${editingId}`
            : "/api/addresses",
          {
            method:
              editingId
                ? "PUT"
                : "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify({
              ...form,
              userId:
                (
                  session?.user as any
                )?.id,
            }),
          }
        );

      if (!response.ok) {
        const data =
          await response.json();

        throw new Error(
          data.error ||
            "Failed to save address"
        );
      }

      showSuccess(
        editingId
          ? "Address updated successfully ✅"
          : "Address saved successfully ✅"
      );

      resetForm();

      loadAddresses();
    } catch (error: any) {
      console.error(error);

      showError(
        error.message ||
          "Failed to save address"
      );
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-10">
      <h1 className="text-4xl font-bold mb-8">
        My Addresses
      </h1>

      <form
        onSubmit={saveAddress}
        className="border rounded-xl p-6 bg-white shadow"
      >
        <h2 className="text-xl font-bold mb-4">
          {editingId
            ? "Edit Address"
            : "Add Address"}
        </h2>

        <div className="grid md:grid-cols-2 gap-4">
          <input
            className="border p-3 rounded"
            placeholder="Full Name"
            value={
              form.fullName
            }
            onChange={(e) =>
              setForm({
                ...form,
                fullName:
                  e.target.value,
              })
            }
            required
          />

          <input
            className="border p-3 rounded"
            placeholder="Phone"
            value={form.phone}
            onChange={(e) =>
              setForm({
                ...form,
                phone:
                  e.target.value,
              })
            }
            required
          />

          <input
            className="border p-3 rounded md:col-span-2"
            placeholder="Address Line 1"
            value={
              form.addressLine1
            }
            onChange={(e) =>
              setForm({
                ...form,
                addressLine1:
                  e.target.value,
              })
            }
            required
          />

          <input
            className="border p-3 rounded md:col-span-2"
            placeholder="Address Line 2"
            value={
              form.addressLine2
            }
            onChange={(e) =>
              setForm({
                ...form,
                addressLine2:
                  e.target.value,
              })
            }
          />

          <input
            className="border p-3 rounded"
            placeholder="City"
            value={form.city}
            onChange={(e) =>
              setForm({
                ...form,
                city:
                  e.target.value,
              })
            }
            required
          />

          <input
            className="border p-3 rounded"
            placeholder="State"
            value={form.state}
            onChange={(e) =>
              setForm({
                ...form,
                state:
                  e.target.value,
              })
            }
            required
          />

          <input
            className="border p-3 rounded"
            placeholder="Postal Code"
            value={
              form.postalCode
            }
            onChange={(e) =>
              setForm({
                ...form,
                postalCode:
                  e.target.value,
              })
            }
            required
          />

          <input
            className="border p-3 rounded"
            placeholder="Country"
            value={
              form.country
            }
            onChange={(e) =>
              setForm({
                ...form,
                country:
                  e.target.value,
              })
            }
            required
          />
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="submit"
            className="bg-blue-600 text-white px-6 py-3 rounded"
          >
            {editingId
              ? "Update Address"
              : "Save Address"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="bg-gray-500 text-white px-6 py-3 rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-10 space-y-4">
        {addresses.map(
          (address) => (
            <div
              key={address.id}
              className="border rounded-xl p-5 bg-white shadow"
            >
              <h3 className="font-bold text-lg">
                {address.fullName}
              </h3>

              <p>
                {address.phone}
              </p>

              <p className="mt-2">
                {
                  address.addressLine1
                }
              </p>

              {address.addressLine2 && (
                <p>
                  {
                    address.addressLine2
                  }
                </p>
              )}

              <p>
                {address.city},{" "}
                {address.state}
              </p>

              <p>
                {
                  address.postalCode
                }
              </p>

              <p>
                {address.country}
              </p>

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() =>
                    editAddress(
                      address
                    )
                  }
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Edit
                </button>

                <button
  onClick={() =>
    setDeleteId(address.id)
  }
  className="bg-red-600 text-white px-4 py-2 rounded"
>
  Delete
</button>
              </div>
            </div>
          )
        )}
      </div>
      {deleteId && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
      <h3 className="text-xl font-bold mb-3">
        Delete Address
      </h3>

      <p className="text-gray-600 mb-6">
        Are you sure you want to
        delete this address?
      </p>

      <div className="flex justify-end gap-3">
        <button
          onClick={() =>
            setDeleteId(null)
          }
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Cancel
        </button>

        <button
          onClick={() =>
            deleteAddress(deleteId)
          }
          className="px-4 py-2 bg-red-600 text-white rounded"
        >
          Delete
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}