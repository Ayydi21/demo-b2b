"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
  showSuccess,
  showError,
} from "@/src/lib/toast";

export default function EditUserPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id as string;

  const [user, setUser] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(false);

  const [newPassword, setNewPassword] =
    useState("");

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const response = await fetch(
        `/api/admin/users/${id}`
      );

      const data =
        await response.json();

      setUser(data);
    } catch {
      showError(
        "Failed to load user"
      );
    }
  }

  async function saveUser() {
    try {
      setLoading(true);

      const response =
        await fetch(
          `/api/admin/users/${id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              user
            ),
          }
        );

      if (!response.ok)
        throw new Error();

      showSuccess(
        "User updated successfully ✅"
      );

      router.push(
        "/admin/users"
      );
    } catch {
      showError(
        "Failed to update user"
      );
    } finally {
      setLoading(false);
    }
  }

  async function approveUser() {
    try {
      const response =
        await fetch(
          `/api/admin/users/${id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              status:
                "APPROVED",
              isActive: true,
            }),
          }
        );

      if (!response.ok)
        throw new Error();

      setUser({
        ...user,
        status: "APPROVED",
      });

      showSuccess(
        "User approved ✅"
      );

      const whatsappUrl =
        `https://wa.me/${user.phone}?text=${encodeURIComponent(
          `✅ Hello ${user.firstName},

Your DomoShop B2B account has been approved.

You can now login and start placing orders.

Login:
${window.location.origin}/login

Thank you.`
        )}`;

      window.open(
        whatsappUrl,
        "_blank"
      );
    } catch {
      showError(
        "Approval failed"
      );
    }
  }

  async function rejectUser() {
    const confirmed =
      window.confirm(
        "Reject this user?"
      );

    if (!confirmed) return;

    try {
      const response =
        await fetch(
          `/api/admin/users/${id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              status:
                "REJECTED",
              isActive: false,
            }),
          }
        );

      if (!response.ok)
        throw new Error();

      setUser({
        ...user,
        status: "REJECTED",
      });

      showSuccess(
        "User rejected ✅"
      );
    } catch {
      showError(
        "Reject failed"
      );
    }
  }

  async function resetPassword() {
    if (!newPassword) {
      showError(
        "Please enter a password"
      );
      return;
    }

    try {
      const response =
        await fetch(
          `/api/admin/users/${id}/reset-password`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              password:
                newPassword,
            }),
          }
        );

      if (!response.ok)
        throw new Error();

      showSuccess(
        "Password reset successfully ✅"
      );

      setNewPassword("");
    } catch {
      showError(
        "Password reset failed"
      );
    }
  }

  if (!user) {
    return (
      <div className="p-10">
        Loading...
      </div>
    );
  }

  const whatsappUrl =
    `https://wa.me/${user.phone}?text=${encodeURIComponent(
      `✅ Hello ${user.firstName},

Your DomoShop B2B account has been approved.

You can now login and start placing orders.

Login:
${window.location.origin}/login

Thank you.`
    )}`;

  return (
    <div className="max-w-3xl mx-auto p-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold">
          Edit User
        </h1>

        <button
          onClick={() =>
            router.push("/admin/users")
          }
          className="bg-gray-700 hover:bg-gray-800 text-white px-5 py-2 rounded-lg"
        >
          ← Back to Users
        </button>
      </div>


      <div className="bg-white border rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">
          Registration Status
        </h2>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <strong>Status:</strong>{" "}
            <span
              className={`font-semibold ${
                user.status ===
                "APPROVED"
                  ? "text-green-600"
                  : user.status ===
                    "REJECTED"
                  ? "text-red-600"
                  : "text-yellow-600"
              }`}
            >
              {user.status}
            </span>
          </div>

          <div>
            <strong>
              Email Verified:
            </strong>{" "}
            {user.emailVerified
              ? "✅ Yes"
              : "❌ No"}
          </div>

          <div>
            <strong>Phone:</strong>{" "}
            {user.phone}
          </div>

          {user.alternatePhone && (
            <div>
              <strong>
                Alternative Phone:
              </strong>{" "}
              {user.alternatePhone}
            </div>
          )}
          

          <div>
            <strong>Active:</strong>{" "}
            {user.isActive
              ? "✅ Yes"
              : "❌ No"}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-6">
          <button
            onClick={approveUser}
            disabled={
              user.status ===
              "APPROVED"
            }
            className="bg-green-600 text-white px-5 py-2 rounded"
          >
            Approve User
          </button>

          <button
            onClick={rejectUser}
            disabled={
              user.status ===
              "REJECTED"
            }
            className="bg-red-600 text-white px-5 py-2 rounded"
          >
            Reject User
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded"
          >
            📱 WhatsApp Customer
          </a>
        </div>
      </div>

      <div className="space-y-4">
        <input
          value={
            user.firstName || ""
          }
          onChange={(e) =>
            setUser({
              ...user,
              firstName:
                e.target.value,
            })
          }
          className="w-full border p-3 rounded"
          placeholder="First Name"
        />

        <input
          value={
            user.lastName || ""
          }
          onChange={(e) =>
            setUser({
              ...user,
              lastName:
                e.target.value,
            })
          }
          className="w-full border p-3 rounded"
          placeholder="Last Name"
        />

        <input
          value={user.email || ""}
          onChange={(e) =>
            setUser({
              ...user,
              email:
                e.target.value,
            })
          }
          className="w-full border p-3 rounded"
          placeholder="Email"
        />

        <input
          value={user.phone || ""}
          onChange={(e) =>
            setUser({
              ...user,
              phone:
                e.target.value,
            })
          }
          className="w-full border p-3 rounded"
          placeholder="Phone"
        />

        <input
          value={
            user.alternatePhone || ""
          }
          onChange={(e) =>
            setUser({
              ...user,
              alternatePhone:
                e.target.value,
            })
          }
          className="w-full border p-3 rounded"
          placeholder="Alternative Phone"
        />

        <div className="space-y-2">

        <label className="font-medium">
          Company Logo
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const selectedFile =
              e.target.files?.[0];

            if (!selectedFile) return;

            const formData =
              new FormData();

            formData.append(
              "file",
              selectedFile
            );

            const response =
              await fetch(
                "/api/upload/company-logo",
                {
                  method: "POST",
                  body: formData,
                }
              );

            const data =
              await response.json();

            if (data.url) {
              setUser({
                ...user,
                companyLogo:
                  data.url,
              });
            }
          }}
          className="w-full border p-3 rounded"
        />

        {user.companyLogo && (
          <img
            src={user.companyLogo}
            alt="Company Logo"
            className="w-24 h-24 object-cover rounded-lg border"
          />
        )}

      </div>


      <input
        value={user.gstNumber || ""}
        onChange={(e) =>
          setUser({
            ...user,
            gstNumber:
              e.target.value,
          })
        }
        className="w-full border p-3 rounded"
        placeholder="GST Number"
      />


        <input
          value={
            user.addresses?.[0]?.addressLine1 || ""
          }
          onChange={(e) =>
            setUser({
              ...user,
              addresses: [
                {
                  ...(user.addresses?.[0] || {}),
                  addressLine1: e.target.value,
                },
              ],
            })
          }
          className="w-full border p-3 rounded"
          placeholder="Address Line 1"
        />

        <input
          value={
            user.addresses?.[0]?.addressLine2 || ""
          }
          onChange={(e) =>
            setUser({
              ...user,
              addresses: [
                {
                  ...(user.addresses?.[0] || {}),
                  addressLine2: e.target.value,
                },
              ],
            })
          }
          className="w-full border p-3 rounded"
          placeholder="Address Line 2"
        />

        <input
          value={
            user.addresses?.[0]?.city || ""
          }
          onChange={(e) =>
            setUser({
              ...user,
              addresses: [
                {
                  ...(user.addresses?.[0] || {}),
                  city: e.target.value,
                },
              ],
            })
          }
          className="w-full border p-3 rounded"
          placeholder="City"
        />

        <input
          value={
            user.addresses?.[0]?.state || ""
          }
          onChange={(e) =>
            setUser({
              ...user,
              addresses: [
                {
                  ...(user.addresses?.[0] || {}),
                  state: e.target.value,
                },
              ],
            })
          }
          className="w-full border p-3 rounded"
          placeholder="State"
        />

        <input
          value={
            user.addresses?.[0]?.postalCode || ""
          }
          onChange={(e) =>
            setUser({
              ...user,
              addresses: [
                {
                  ...(user.addresses?.[0] || {}),
                  postalCode: e.target.value,
                },
              ],
            })
          }
          className="w-full border p-3 rounded"
          placeholder="Postal Code"
        />

        <input
          value={
            user.addresses?.[0]?.country || ""
          }
          onChange={(e) =>
            setUser({
              ...user,
              addresses: [
                {
                  ...(user.addresses?.[0] || {}),
                  country: e.target.value,
                },
              ],
            })
          }
          className="w-full border p-3 rounded"
          placeholder="Country"
        />

        <select
          value={user.role}
          onChange={(e) =>
            setUser({
              ...user,
              role:
                e.target.value,
            })
          }
          className="w-full border p-3 rounded"
        >
          <option value="CUSTOMER">
            CUSTOMER
          </option>

          <option value="ADMIN">
            ADMIN
          </option>
        </select>

        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={
              user.isActive
            }
            onChange={(e) =>
              setUser({
                ...user,
                isActive:
                  e.target.checked,
              })
            }
          />

          Active User
        </label>

        <button
          onClick={saveUser}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded"
        >
          {loading
            ? "Saving..."
            : "Save Changes"}
        </button>

        <div className="border-t pt-8 mt-8">
          <h2 className="text-xl font-bold mb-4">
            Reset Password
          </h2>

          <input
            type="password"
            value={
              newPassword
            }
            autoComplete="new-password"
            onChange={(e) =>
              setNewPassword(
                e.target.value
              )
            }
            placeholder="Enter New Password"
            className="w-full border p-3 rounded mb-4"
          />

          <button
            onClick={
              resetPassword
            }
            className="bg-indigo-600 text-white px-6 py-3 rounded"
          >
            Reset Password
          </button>
        </div>
      </div>
    </div>
  );
}