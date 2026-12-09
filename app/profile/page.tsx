import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import { prisma } from "@/src/lib/prisma";

import Link from "next/link";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const session =
    await getServerSession(
      authOptions
    );

  if (!session?.user) {
    redirect("/login");
  }

  const user =
    await prisma.user.findUnique({
      where: {
        id: (session.user as any).id,
      },
      include: {
        orders: true,
        addresses: true,
        wishlists: true,
      },
    });

  if (!user) {
    redirect("/login");
  }

  const isAdmin =
    user.role === "ADMIN";

  return (
    <div className="max-w-6xl mx-auto p-10">
      <div className="flex items-center justify-between mb-8">
      <h1 className="text-4xl font-bold">
        {isAdmin
          ? "Admin Profile"
          : "My Profile"}
      </h1>
      <Link
        href="/profile/edit"
        className="inline-block bg-blue-600 text-white px-5 py-3 rounded-lg"
      >
        Edit Profile
      </Link>
      </div>

      <div className="bg-white rounded-xl shadow p-8 mb-8">
        <div className="flex items-center gap-6">
          {user.companyLogo ? (
            <img
              src={user.companyLogo}
              alt="Company Logo"
              className="w-24 h-24 rounded-full object-cover border"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-blue-600 text-white flex items-center justify-center text-4xl font-bold">
              {user.firstName[0]}
            </div>
          )}

          <div>
            <h2 className="text-3xl font-bold">
              {user.firstName}{" "}
              {user.lastName}
            </h2>

            <p className="text-gray-600">
              {user.email}
            </p>

            <p className="text-gray-600">
              {user.phone}
            </p>

            {user.alternatePhone && (
              <p className="text-gray-600">
                {user.alternatePhone}
              </p>
            )}

            {user.companyName && (
              <p className="text-gray-600">
                🏢 {user.companyName}
              </p>
            )}

            {user.businessType && (
              <p className="text-gray-600">
                💼 {user.businessType}
              </p>
            )}

            {user.gstNumber && (
              <p className="text-gray-600">
                GST: {user.gstNumber}
              </p>
            )}

            {(user.city || user.state) && (
              <p className="text-gray-600">
                📍 {user.city}
                {user.city && user.state
                  ? ", "
                  : ""}
                {user.state}
              </p>
            )}

            <div className="mt-2">
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                {user.role}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-8 mb-8">
            <h2 className="text-2xl font-bold mb-4">
              Business Information
            </h2>

            <div className="grid md:grid-cols-2 gap-4">

              <div>
                <p className="text-gray-500">
                  Company Name
                </p>

                <p className="font-semibold">
                  {user.companyName || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">
                  Business Type
                </p>

                <p className="font-semibold">
                  {user.businessType || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">
                  GST Number
                </p>

                <p className="font-semibold">
                  {user.gstNumber || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-500">
                  Location
                </p>

                <p className="font-semibold">
                  {user.city || "-"}
                  {user.city &&
                  user.state
                    ? ", "
                    : ""}
                  {user.state || ""}
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>

      {isAdmin ? (
        <>
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white shadow rounded-xl p-6">
              <p className="text-gray-500">
                Orders
              </p>

              <p className="text-3xl font-bold">
                {user.orders.length}
              </p>
            </div>

            <div className="bg-white shadow rounded-xl p-6">
              <p className="text-gray-500">
                Addresses
              </p>

              <p className="text-3xl font-bold">
                {user.addresses.length}
              </p>
            </div>

            <div className="bg-white shadow rounded-xl p-6">
              <p className="text-gray-500">
                Products
              </p>

              <p className="text-3xl font-bold">
                Admin
              </p>
            </div>

            <div className="bg-white shadow rounded-xl p-6">
              <p className="text-gray-500">
                Users
              </p>

              <p className="text-3xl font-bold">
                Admin
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-4">
            <Link
              href="/admin"
              className="bg-blue-600 text-white p-4 rounded-xl text-center"
            >
              Dashboard
            </Link>            

            <Link
              href="/admin/orders"
              className="bg-green-600 text-white p-4 rounded-xl text-center"
            >
              Manage Orders
            </Link>

            <Link
              href="/admin/products"
              className="bg-purple-600 text-white p-4 rounded-xl text-center"
            >
              Manage Products
            </Link>

            <Link
              href="/admin/users"
              className="bg-orange-600 text-white p-4 rounded-xl text-center"
            >
              Manage Users
            </Link>
          </div>
        </>
      ) : (
        <>
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white shadow rounded-xl p-6">
              <p className="text-gray-500">
                Orders
              </p>

              <p className="text-3xl font-bold">
                {user.orders.length}
              </p>
            </div>

            <div className="bg-white shadow rounded-xl p-6">
              <p className="text-gray-500">
                Addresses
              </p>

              <p className="text-3xl font-bold">
                {user.addresses.length}
              </p>
            </div>

            <div className="bg-white shadow rounded-xl p-6">
              <p className="text-gray-500">
                Wishlist
              </p>

              <p className="text-3xl font-bold">
                {user.wishlists.length}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/orders"
              className="bg-blue-600 text-white p-4 rounded-xl text-center"
            >
              My Orders
            </Link>

            <Link
              href="/profile/addresses"
              className="bg-green-600 text-white p-4 rounded-xl text-center"
            >
              Addresses
            </Link>

            <Link
              href="/wishlist"
              className="bg-purple-600 text-white p-4 rounded-xl text-center"
            >
              Wishlist
            </Link>

            <Link
              href="/cart"
              className="bg-orange-600 text-white p-4 rounded-xl text-center"
            >
              Cart
            </Link>

            <Link
              href="/quotations"
              className="bg-indigo-600 text-white p-4 rounded-xl text-center"
            >
              Quotations
            </Link>

          </div>
        </>
      )}
    </div>
  );
}