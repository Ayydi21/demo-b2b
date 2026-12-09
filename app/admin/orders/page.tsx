import { prisma } from "@/src/lib/prisma";
import OrderStatusSelect from "@/components/OrderStatusSelect";
import ShippingInfoForm from "@/components/ShippingInfoForm";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import { redirect } from "next/navigation";

export default async function AdminOrdersPage() {
  const session =
    await getServerSession(authOptions);

  if (
    !session ||
    (session.user as any)?.role !==
      "ADMIN"
  ) {
    redirect("/");
  }

  const orders =
    await prisma.order.findMany({
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

  return (
    <div className="max-w-7xl mx-auto p-10">
      <h1 className="text-4xl font-bold mb-8">
        Admin Orders
      </h1>

      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3 text-left">
                Order ID
              </th>

              <th className="border p-3 text-left">
                Customer
              </th>

              <th className="border p-3 text-left">
                Email
              </th>

              <th className="border p-3 text-left">
                Total
              </th>

              <th className="border p-3 text-left">
                Status
              </th>

              <th className="border p-3 text-left">
                Date
              </th>

              <th className="border p-3 text-left">
                Courier
              </th>

              <th className="border p-3 text-left">
                Tracking Number
              </th>

              <th className="border p-3 text-left">
                Shipment
              </th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="border p-3">
                  {order.id}
                </td>

                <td className="border p-3">
                  {order.user
                    ? `${order.user.firstName} ${order.user.lastName}`
                    : "Unknown User"}
                </td>

                <td className="border p-3">
                  {order.user?.email ??
                    "No Email"}
                </td>

                <td className="border p-3">
                  ₹ {order.total}
                </td>

                <td className="border p-3">
                  <OrderStatusSelect
                    orderId={order.id}
                    currentStatus={
                      order.status
                    }
                  />
                </td>

                <td className="border p-3">
                  {new Date(
                    order.createdAt
                  ).toLocaleString()}
                </td>

                <td className="border p-3">
                  {order.courierPartner ??
                    "Not Assigned"}
                </td>

                <td className="border p-3">
                  {order.trackingNumber ??
                    "Not Available"}
                </td>

                <td className="border p-3">
                  <ShippingInfoForm
                    orderId={order.id}
                    currentCourier={
                      order.courierPartner
                    }
                    currentTrackingNumber={
                      order.trackingNumber
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {orders.length === 0 && (
          <div className="p-6 text-center text-gray-500">
            No orders found.
          </div>
        )}
      </div>
    </div>
  );
}