import { prisma } from "@/src/lib/prisma";
import { notFound } from "next/navigation";

import Image from "next/image";

interface OrderDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function OrderDetailsPage({
  params,
}: OrderDetailsPageProps) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: {
      id,
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
      user: true,
    },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="max-w-5xl mx-auto p-10">

      <h1 className="text-4xl font-bold mb-8">
        Order Details
      </h1>

      {/* Order Summary */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">

        {order.user && (
          <p className="mb-2">
            <strong>Customer:</strong>{" "}
            {order.user.firstName}{" "}
            {order.user.lastName}
          </p>
        )}

        <p>
          <strong>Order ID:</strong>{" "}
          {order.id}
        </p>

        <p className="mt-2">
          <strong>Status:</strong>{" "}
          {order.status}
        </p>

        <p className="mt-2">
          <strong>Total:</strong> ₹
          {order.total}
        </p>

        <p className="mt-2">
          <strong>Date:</strong>{" "}
          {new Date(
            order.createdAt
          ).toLocaleDateString()}
        </p>

      </div>

      {/* Shipping Address */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">

        <h2 className="text-2xl font-bold mb-4">
          Shipping Address
        </h2>

        {order.shippingName ? (
          <div className="space-y-1">

            <p className="font-semibold">
              {order.shippingName}
            </p>

            <p>
              {order.shippingPhone}
            </p>

            <p>
              {order.shippingAddress1}
            </p>

            {order.shippingAddress2 && (
              <p>
                {order.shippingAddress2}
              </p>
            )}

            <p>
              {order.shippingCity},{" "}
              {order.shippingState}
            </p>

            <p>
              {order.shippingPostalCode}
            </p>

            <p>
              {order.shippingCountry}
            </p>

          </div>
        ) : (
          <p className="text-gray-500">
            Address information not available for this order.
          </p>
        )}

      </div>

      {/* Products */}

      <h2 className="text-2xl font-bold mb-4">
        Products
      </h2>

      {order.items.length === 0 ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          Product information is not available for this older order.
          Please view a recently placed order for full product details.
        </div>
      ) : (
        <div className="space-y-4">

          {order.items.map((item) => (
            <div
              key={item.id}
              className="border rounded-lg p-4 flex justify-between items-center"
            >

              <div>

                <div className="flex items-center gap-4">

                  <Image
                    src={
                      item.product.imageUrl ||
                      "/placeholder-product.png"
                    }
                    alt={item.product.name}
                    width={80}
                    height={80}
                    className="rounded object-cover"
                  />

                  <div>

                    <h3 className="font-semibold text-lg">
                      {item.product.name}
                    </h3>

                    <p>
                      Quantity:{" "}
                      {item.quantity}
                    </p>

                  </div>

                </div>

              </div>

              <div className="text-right">

                <p className="font-bold text-green-600">
                  ₹{item.price}
                </p>

                <p className="text-sm text-gray-500">
                  Qty: {item.quantity}
                </p>

                <p className="font-semibold">
                  ₹
                  {(
                    item.price *
                    item.quantity
                  ).toFixed(2)}
                </p>

              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}