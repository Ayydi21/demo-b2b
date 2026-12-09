import Link from "next/link";

import { prisma } from "@/src/lib/prisma";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { redirect } from "next/navigation";

import UserActions from "@/components/UserActions";

export default async function AdminUsersPage() {
  const session =
    await getServerSession(
      authOptions
    );

  if (
    !session ||
    (session.user as any)?.role !==
      "ADMIN"
  ) {
    redirect("/");
  }

  const users =
    await prisma.user.findMany({
      include: {
        orders: true,
        addresses: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

  const totalUsers =
    users.length;

  const activeUsers =
    users.filter(
      (user) => user.isActive
    ).length;

  const pendingUsers =
    users.filter(
      (user) =>
        user.status ===
        "PENDING"
    ).length;

  const adminUsers =
    users.filter(
      (user) =>
        user.role === "ADMIN"
    ).length;

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold">
            User Management
          </h1>

          <p className="text-gray-500 mt-2">
            Manage customer approvals,
            access and status.
          </p>
        </div>

        <Link
          href="/admin/users/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl"
        >
          + Create User
        </Link>
      </div>

      {/* KPI Cards */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-10">
        <div className="bg-gradient-to-r from-blue-500 to-blue-700 rounded-2xl p-6 text-white shadow">
          <p className="text-blue-100">
            Total Users
          </p>

          <h2 className="text-4xl font-bold mt-2">
            {totalUsers}
          </h2>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-700 rounded-2xl p-6 text-white shadow">
          <p className="text-green-100">
            Active Users
          </p>

          <h2 className="text-4xl font-bold mt-2">
            {activeUsers}
          </h2>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-700 rounded-2xl p-6 text-white shadow">
          <p className="text-purple-100">
            Admin Users
          </p>

          <h2 className="text-4xl font-bold mt-2">
            {adminUsers}
          </h2>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-700 rounded-2xl p-6 text-white shadow">
          <p className="text-orange-100">
            Pending Approval
          </p>

          <h2 className="text-4xl font-bold mt-2">
            {pendingUsers}
          </h2>
        </div>
      </div>

      {/* Users */}

      <div className="space-y-6">
        {users.map((user) => (
          <div
            key={user.id}
            className="bg-white rounded-2xl shadow border border-gray-100 p-6 hover:shadow-lg transition"
          >
            <div className="space-y-6">
              {/* User Info */}

              <div className="flex-1">
                
                <div className="grid md:grid-cols-2 gap-8 items-start">

                  {/* LEFT SIDE */}

                  <div>

                    <div className=" items-center gap-4">

                      <div className="items-center gap-4 mb-4">
                        {user.companyLogo ? (
                          <img
                            src={user.companyLogo}
                            alt={user.companyName || user.firstName}
                            className="w-50 h-50 rounded-full object-cover border"
                          />
                        ) : (
                          <div
                            className={`w-50 h-50 rounded-full flex items-center justify-center text-xl font-bold
                            ${
                              user.status === "APPROVED"
                                ? "bg-green-100 text-green-700"
                                : user.status === "PENDING"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {user.firstName?.charAt(0)}
                          </div>
                        )}
                      </div>

                      <div>

                        <h2 className="text-2xl font-bold">
                          {user.firstName} {user.lastName}
                        </h2>

                        <p className="text-gray-500">
                          {user.email}
                        </p>

                        <p className="text-gray-600">
                          📞 {user.phone}
                        </p>

                        {user.alternatePhone && (
                          <p className="text-gray-600">
                            📞 Alt: {user.alternatePhone}
                          </p>
                        )}

                        {user.gstNumber && (
                          <p className="text-gray-500">
                            GST: {user.gstNumber}
                          </p>
                        )}

                      </div>

                      

                    </div>
                    <div className="flex flex-wrap gap-2 mt-5">
                  <span
                    className={
                      user.role ===
                      "ADMIN"
                        ? "bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm"
                        : "bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm"
                    }
                  >
                    {user.role}
                  </span>

                  <span
                    className={
                      user.status ===
                      "APPROVED"
                        ? "bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm"
                        : user.status ===
                          "PENDING"
                        ? "bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm"
                        : "bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm"
                    }
                  >
                    {user.status}
                  </span>

                  <span
                    className={
                      user.isActive
                        ? "bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm"
                        : "bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm"
                    }
                  >
                    {user.isActive
                      ? "ACTIVE"
                      : "DISABLED"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-6 mt-5 text-sm">
                  <div>
                    <span className="font-semibold">
                      📦 Orders:
                    </span>{" "}
                    {user.orders.length}
                  </div>

                  <div>
                    <span className="font-semibold">
                      🏠 Addresses:
                    </span>{" "}
                    {user.addresses.length}
                  </div>                 

                  <div>
                    <span className="font-semibold">
                      📅 Joined:
                    </span>{" "}
                    {new Date(
                      user.createdAt
                    ).toLocaleDateString()}
                  </div>
                </div>

                  </div>

                  {/* RIGHT SIDE */}

                  <div>

                    {user.addresses?.length > 0 && (
                      <div className="bg-gray-50 rounded-xl p-4">

                        <h3 className="text-lg font-semibold mb-3">
                          🏢 Business Address
                        </h3>

                        <p>
                          {user.addresses[0].addressLine1}
                        </p>

                        {user.addresses[0].addressLine2 && (
                          <p>
                            {user.addresses[0].addressLine2}
                          </p>
                        )}

                        <p>
                          {user.addresses[0].city},{" "}
                          {user.addresses[0].state}
                        </p>

                        <p>
                          {user.addresses[0].postalCode}
                        </p>

                        <p>
                          {user.addresses[0].country}
                        </p>

                        <iframe
                          src={`https://www.google.com/maps?q=${encodeURIComponent(
                            [
                              user.addresses[0].addressLine1,
                              user.addresses[0].addressLine2,
                              user.addresses[0].city,
                              user.addresses[0].state,
                              user.addresses[0].postalCode,
                              user.addresses[0].country,
                            ]
                              .filter(Boolean)
                              .join(", ")
                          )}&output=embed`}
                          className="w-full h-56 rounded-lg border mt-4"
                          loading="lazy"
                        />

                      </div>
                    )}

                  </div>

                </div>

                
              </div>

              {/* Actions */}

              <div className="border-t border-gray-200 mt-5 pt-4">
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/admin/users/${user.id}`}
                    className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg"
                  >
                    Edit
                  </Link>

                  <UserActions
                    userId={user.id}
                    status={user.status}
                    isActive={user.isActive}
                  />

                  <Link
                    href={`/admin/users/${user.id}`}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
                  >
                    Reset Password
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}

        {users.length === 0 && (
          <div className="bg-white rounded-2xl shadow p-12 text-center">
            <p className="text-gray-500">
              No users found.
            </p>
          </div>
        )}
      </div>

      

    </div>
  );
}