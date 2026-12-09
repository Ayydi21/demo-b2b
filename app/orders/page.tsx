"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

export default function OrdersPage() {
  const [orders, setOrders] =
    useState<any[]>([]);

  useEffect(() => {
    fetch("/api/orders")
      .then((res) => res.json())
      .then((data) =>
        setOrders(data)
      );
  }, []);

  const getStatusColor = (
    status: string
  ) => {
    switch (status) {
      case "DELIVERED":
        return "bg-green-100 text-green-700";

      case "SHIPPED":
        return "bg-blue-100 text-blue-700";

      case "CANCELLED":
        return "bg-red-100 text-red-700";

      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      <h1 className="text-4xl font-bold mb-8">
        My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 text-center">
          No orders found.
        </div>
      ) : (
        <div className="grid gap-6">

          {orders.map(
            (
              order,
              index
            ) => (
              <Link
                href={`/orders/${order.id}`}
                key={order.id}
              >
                <div className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md transition">

                  <div className="flex justify-between items-start">

                    <div>
                      <h2 className="font-bold text-xl">
                        Order #
                        {1000 +
                          index}
                      </h2>

                      <p className="text-gray-500 mt-1">
                        {new Date(
                          order.createdAt
                        ).toLocaleDateString()}
                      </p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>

                  </div>

                  <div className="mt-6 grid md:grid-cols-3 gap-4">

                    <div>
                      <p className="text-gray-500 text-sm">
                        Total
                      </p>
                      <p className="font-bold text-lg">
                        ₹
                        {Number(
                          order.total
                        ).toLocaleString()}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-sm">
                        Items
                      </p>

                      <p className="font-bold text-lg">
                        {
                          order.items
                            ?.length
                        }
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-500 text-sm">
                        Order ID
                      </p>

                      <p className="font-medium truncate">
                        {order.id.slice(
                          0,
                          12
                        )}
                        ...
                      </p>
                    </div>

                  </div>

                </div>
              </Link>
            )
          )}

        </div>
      )}
    </div>
  );
}