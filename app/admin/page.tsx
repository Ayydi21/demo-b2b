import { prisma } from "@/src/lib/prisma";
import DashboardStat from "@/components/DashboardStat";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import { redirect } from "next/navigation";
import AdminAnalytics from "@/components/AdminAnalytics";

export default async function AdminPage() {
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

  const totalProducts =
    await prisma.product.count();

  const totalUsers =
    await prisma.user.count({
      where: {
        role: "CUSTOMER",
      },
    });

  const totalEnquiries =
    await prisma.enquiry.count();

  const quotationsSent =
    await prisma.quotation.count({
      where: {
        status: "SENT",
      },
    });

  const quotationsAccepted =
    await prisma.quotation.count({
      where: {
        status: "ACCEPTED",
      },
    });

  const quotationsRejected =
    await prisma.quotation.count({
      where: {
        status: "REJECTED",
      },
    });

  const orderConfirmed =
    await prisma.enquiry.count({
      where: {
        status:
          "ORDER_CONFIRMED",
      },
    });

  const quotationSentEnquiries =
    await prisma.enquiry.count({
      where: {
        status:
          "QUOTATION_SENT",
      },
    });

  const newEnquiries =
    await prisma.enquiry.count({
      where: {
        status: "NEW",
      },
    });

  const pendingUsers =
    await prisma.user.count({
      where: {
        status: "PENDING",
      },
    });

  const wishlistItems =
    await prisma.wishlist.count();

  const deletedProducts =
    await prisma.product.count({
      where: {
        isDeleted: true,
      },
    });

  const totalOrders =
    await prisma.order.count();

  const pendingOrders =
    await prisma.order.count({
      where: {
        status: "PENDING",
      },
    });

  const deliveredOrders =
    await prisma.order.count({
      where: {
        status: "DELIVERED",
      },
    });

  const outOfStockCount =
    await prisma.product.count({
      where: {
        stockQty: 0,
      },
    });

  const revenueData =
    await prisma.order.findMany();

  const totalRevenue =
    revenueData.reduce(
      (sum, order) =>
        sum + order.total,
      0
    );

  const averageOrderValue =
    totalOrders > 0
      ? totalRevenue /
        totalOrders
      : 0;

  const recentEnquiries =
    await prisma.enquiry.findMany({
      include: {
        user: true,
      },

      orderBy: {
        createdAt: "desc",
      },

      take: 5,
    });

  const recentOrders =
    await prisma.order.findMany({
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    });

  const lowStockProducts =
    await prisma.product.findMany({
      where: {
        isDeleted: false,
        stockQty: {
          lte: 3,
        },
      },
      orderBy: {
        stockQty: "asc",
      },
    });

  const revenueChartData = [
    {
      month: "Jan",
      revenue: 12000,
    },
    {
      month: "Feb",
      revenue: 18000,
    },
    {
      month: "Mar",
      revenue: 14000,
    },
    {
      month: "Apr",
      revenue: 25000,
    },
    {
      month: "May",
      revenue: 31000,
    },
    {
      month: "Jun",
      revenue: 28000,
    },
  ];

  const orderChartData = [
    {
      month: "Jan",
      orders: 10,
    },
    {
      month: "Feb",
      orders: 18,
    },
    {
      month: "Mar",
      orders: 12,
    },
    {
      month: "Apr",
      orders: 28,
    },
    {
      month: "May",
      orders: 35,
    },
    {
      month: "Jun",
      orders: 30,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-10">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-8 mb-8 shadow">
        <h1 className="text-4xl font-bold">
          Welcome, {session.user.name}
        </h1>

        <p className="mt-2 text-blue-100">
          Here's what's happening in your store today.
        </p>
      </div>

      {/* Quick Actions */}

      <div className="bg-white rounded-2xl shadow p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">
          Quick Actions
        </h2>

        <div className="flex flex-wrap gap-3">

          <a
            href="/admin/users"
            className="bg-cyan-600 hover:bg-cyan-600 text-white px-4 py-2 rounded-lg"
          >
            👥 Manage Users
          </a>
          <a
            href="/admin/products/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            ➕ Add Product
          </a>

          <a
            href="/admin/products"
            className="bg-green-600 text-white px-4 py-2 rounded-lg"
          >
            📦 Manage Products
          </a>

          <a
            href="/admin/enquiries"
            className="bg-purple-600 text-white px-4 py-2 rounded-lg"
          >
            📧 Enquiries
          </a>

          <a
            href="/admin/quotations"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
          >
            💰 Quotations
          </a>

          <a
            href="/admin/orders"
            className="bg-purple-600 text-white px-4 py-2 rounded-lg"
          >
            🧾 Orders
          </a>

          <a
            href="/admin/products/deleted"
            className="bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            🗑 Deleted Products
          </a>

          <a
            href="/admin/banners"
            className="bg-pink-600 text-white px-4 py-2 rounded-lg"
          >
            🎯 Banner Management
          </a>
        </div>
      </div>

      {/* KPI Cards */}

      <div className="grid md:grid-cols-3 gap-6">
        <DashboardStat
          title="Products"
          value={totalProducts}
        />

        <DashboardStat
          title="Users"
          value={totalUsers}
        />

        <DashboardStat
          title="Pending Dealers"
          value={pendingUsers}
        />

        <DashboardStat
          title="Enquiries"
          value={totalEnquiries}
        />

        <DashboardStat
          title="New Enquiries"
          value={newEnquiries}
        />

        <DashboardStat
          title="Quotes Sent"
          value={quotationsSent}
        />

        <DashboardStat
          title="Accepted Quotes"
          value={quotationsAccepted}
        />

        <DashboardStat
          title="Rejected Quotes"
          value={quotationsRejected}
        />

        <DashboardStat
          title="Quotation Sent"
          value={quotationSentEnquiries}
        />

        <DashboardStat
          title="Orders Confirmed"
          value={orderConfirmed}
        />

        <DashboardStat
          title="Wishlist Items"
          value={wishlistItems}
        />

        <DashboardStat
          title="Orders"
          value={totalOrders}
        />

        <DashboardStat
          title="Revenue"
          value={`₹${totalRevenue.toFixed(
            2
          )}`}
        />

        <DashboardStat
          title="Deleted Products"
          value={deletedProducts}
        />

        <DashboardStat
          title="Pending Orders"
          value={pendingOrders}
        />

        <DashboardStat
          title="Delivered Orders"
          value={deliveredOrders}
        />

        <DashboardStat
          title="Avg Order"
          value={`₹${averageOrderValue.toFixed(
            2
          )}`}
        />

        <DashboardStat
          title="Out Of Stock"
          value={outOfStockCount}
        />
      </div>

      {/* Low Stock */}

      <div className="mt-12">
        <h2 className="text-3xl font-bold mb-6">
          Low Stock Alerts
        </h2>

        <div className="bg-white rounded-xl shadow p-6">
          {lowStockProducts.length ===
          0 ? (
            <p className="text-green-600 font-semibold">
              ✅ All products sufficiently
              stocked
            </p>
          ) : (
            <div className="space-y-4">
              {lowStockProducts.map(
                (product) => (
                  <div
                    key={product.id}
                    className="flex justify-between border-b pb-2"
                  >
                    <div>
                      <p className="font-medium">
                        {product.name}
                      </p>

                      <p
                        className={
                          product.stockQty ===
                          0
                            ? "text-red-600 text-sm font-semibold"
                            : "text-orange-500 text-sm font-semibold"
                        }
                      >
                        {product.stockQty ===
                        0
                          ? "❌ Out Of Stock"
                          : "⚠ Low Stock"}
                      </p>
                    </div>

                    <span
                      className={
                        product.stockQty ===
                        0
                          ? "text-red-600 font-bold"
                          : "text-orange-500 font-bold"
                      }
                    >
                      {
                        product.stockQty
                      }
                    </span>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">
          Recent Activity
        </h2>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="space-y-4">

            <div className="border-b pb-3">
              ✅ Products in Store:
              <span className="font-bold ml-2">
                {totalProducts}
              </span>
            </div>

            <div className="border-b pb-3">
              👥 Registered Users:
              <span className="font-bold ml-2">
                {totalUsers}
              </span>
            </div>

            <div className="border-b pb-3">
              ❤️ Wishlist Items:
              <span className="font-bold ml-2">
                {wishlistItems}
              </span>
            </div>

            <div className="border-b pb-3">
              🗑 Deleted Products:
              <span className="font-bold ml-2">
                {deletedProducts}
              </span>
            </div>

            <div>
              📦 Total Orders:
              <span className="font-bold ml-2">
                {totalOrders}
              </span>
            </div>

          </div>
        </div>
      </div>

      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">
          Sales Funnel
        </h2>

        <div className="grid md:grid-cols-4 gap-4">

          <div className="bg-white shadow rounded-xl p-6">
            <p className="text-gray-500">
              Enquiries
            </p>

            <p className="text-3xl font-bold">
              {totalEnquiries}
            </p>
          </div>

          <div className="bg-white shadow rounded-xl p-6">
            <p className="text-gray-500">
              Quotations Sent
            </p>

            <p className="text-3xl font-bold text-purple-600">
              {quotationSentEnquiries}
            </p>
          </div>

          <div className="bg-white shadow rounded-xl p-6">
            <p className="text-gray-500">
              Accepted
            </p>

            <p className="text-3xl font-bold text-green-600">
              {quotationsAccepted}
            </p>
          </div>

          <div className="bg-white shadow rounded-xl p-6">
            <p className="text-gray-500">
              Orders Confirmed
            </p>

            <p className="text-3xl font-bold text-blue-600">
              {orderConfirmed}
            </p>
          </div>

        </div>
      </div>


      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">
          Recent Enquiries
        </h2>

        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">
                  Dealer
                </th>

                <th className="p-4 text-left">
                  Company
                </th>

                <th className="p-4 text-left">
                  Status
                </th>

                <th className="p-4 text-left">
                  Date
                </th>
              </tr>
            </thead>

            <tbody>
              {recentEnquiries.map(
                (enquiry) => (
                  <tr
                    key={enquiry.id}
                    className="border-t"
                  >
                    <td className="p-4">
                      {enquiry.user.firstName}
                      {" "}
                      {enquiry.user.lastName}
                    </td>

                    <td className="p-4">
                      {enquiry.user.companyName ||
                        "-"}
                    </td>

                    <td className="p-4">
                      {enquiry.status}
                    </td>

                    <td className="p-4">
                      {new Date(
                        enquiry.createdAt
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>


      {/* Recent Orders */}

      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">
          Recent Orders
        </h2>

        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">
                  Customer
                </th>

                <th className="p-4 text-left">
                  Total
                </th>

                <th className="p-4 text-left">
                  Status
                </th>

                <th className="p-4 text-left">
                  Date
                </th>
              </tr>
            </thead>

            <tbody>
              {recentOrders.map(
                (order) => (
                  <tr
                    key={order.id}
                    className="border-t"
                  >
                    <td className="p-4">
                      {order.user
                        ? `${order.user.firstName} ${order.user.lastName}`
                        : "Unknown User"}
                    </td>

                    <td className="p-4">
                      ₹{order.total}
                    </td>

                    <td className="p-4">
                      <span
                        className={
                          order.status ===
                          "DELIVERED"
                            ? "text-green-600 font-semibold"
                            : order.status ===
                              "PENDING"
                            ? "text-orange-500 font-semibold"
                            : "text-blue-600 font-semibold"
                        }
                      >
                        {
                          order.status
                        }
                      </span>
                    </td>

                    <td className="p-4">
                      {new Date(
                        order.createdAt
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                )
              )}

              
            </tbody>
          </table>
        </div>
      </div>
      <AdminAnalytics
                revenueData={
                  revenueChartData
                }
                orderData={
                  orderChartData
                }
              />
    </div>
  );
}
