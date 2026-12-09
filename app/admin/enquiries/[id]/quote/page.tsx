import { prisma } from "@/src/lib/prisma";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { redirect } from "next/navigation";

import CreateQuotationForm from "@/components/CreateQuotationForm";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function CreateQuotationPage({
  params,
}: Props) {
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

  const { id } =
    await params;

  const enquiry =
    await prisma.enquiry.findUnique({
      where: {
        id,
      },

      include: {
        user: {
          include: {
            addresses: true,
          },
        },

        items: {
          include: {
            product: true,
          },
        },
      },
    });

  if (!enquiry) {
    redirect(
      "/admin/enquiries"
    );
  }

  const estimatedTotal =
    enquiry.items.reduce(
      (sum, item) =>
        sum +
        ((item.product.price ||
          0) *
          item.quantity),
      0
    );

  return (
    <div className="max-w-7xl mx-auto p-10">

      <div className="flex justify-between items-center mb-8">

        <div>
          <h1 className="text-4xl font-bold">
            Create Quotation
          </h1>

          <p className="text-gray-500 mt-2">
            Enquiry #
            {enquiry.id.slice(
              0,
              8
            )}
          </p>
        </div>

      </div>

      {/* Dealer */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">

        <h2 className="text-2xl font-bold mb-4">
          Dealer Information
        </h2>

        <div className="grid md:grid-cols-2 gap-8">

          {/* LEFT */}

          <div>

            {enquiry.user.companyLogo && (
              <img
                src={enquiry.user.companyLogo}
                alt="Company Logo"
                className="w-24 h-24 object-cover rounded-xl border mb-4"
              />
            )}

            <p>
              <strong>Name:</strong>{" "}
              {enquiry.user.firstName} {enquiry.user.lastName}
            </p>

            <p>
              <strong>Company:</strong>{" "}
              {enquiry.user.companyName || "-"}
            </p>

            <p>
              <strong>GST:</strong>{" "}
              {enquiry.user.gstNumber || "-"}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {enquiry.user.email}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {enquiry.user.phone}
            </p>

            {enquiry.user.alternatePhone && (
              <p>
                <strong>Alt Phone:</strong>{" "}
                {enquiry.user.alternatePhone}
              </p>
            )}

            <p>
              <strong>Status:</strong>{" "}
              {enquiry.status}
            </p>

          </div>

          {/* RIGHT */}

          <div>

            {enquiry.user.addresses?.[0] && (
              <div className="bg-gray-50 rounded-xl p-4">

                <h3 className="font-semibold mb-2">
                  Business Address
                </h3>

                <p>
                  {enquiry.user.addresses[0].addressLine1}
                </p>

                {enquiry.user.addresses[0].addressLine2 && (
                  <p>
                    {enquiry.user.addresses[0].addressLine2}
                  </p>
                )}

                <p>
                  {enquiry.user.addresses[0].city},{" "}
                  {enquiry.user.addresses[0].state}
                </p>

                <p>
                  {enquiry.user.addresses[0].postalCode}
                </p>

                <p>
                  {enquiry.user.addresses[0].country}
                </p>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    [
                      enquiry.user.addresses[0].addressLine1,
                      enquiry.user.addresses[0].addressLine2,
                      enquiry.user.addresses[0].city,
                      enquiry.user.addresses[0].state,
                      enquiry.user.addresses[0].postalCode,
                      enquiry.user.addresses[0].country,
                    ]
                      .filter(Boolean)
                      .join(", ")
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-3 text-blue-600 underline"
                >
                  📍 Open Google Maps
                </a>

              </div>
            )}

          </div>

        </div>

      </div>

      {/* Products */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">

        <h2 className="text-2xl font-bold mb-4">
          Quotation Items
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full border">

            <thead>

              <tr className="bg-gray-100">

                <th className="p-3 border text-left">
                  Image
                </th>

                <th className="p-3 border text-left">
                  Product
                </th>

                <th className="p-3 border text-left">
                  Tag No
                </th>


                <th className="p-3 border text-left">
                  Design No
                </th>

                <th className="p-3 border text-left">
                  Gross Wt
                </th>

                <th className="p-3 border text-left">
                  Net Wt
                </th>

                <th className="p-3 border text-left">
                  Stone Wt
                </th>

                <th className="p-3 border text-left">
                  Stone PCS
                </th>

                <th className="p-3 border text-left">
                  Metal
                </th>

                <th className="p-3 border text-left">
                  Purity
                </th>

                <th className="p-3 border text-left">
                  Qty
                </th>

              </tr>

            </thead>

            <tbody>

              {enquiry.items.map(
                (item) => (
                  <tr
                    key={item.id}
                  >
                    <td className="p-3 border">

                      {item.product
                        .imageUrl ? (
                        <img
                          src={
                            item
                              .product
                              .imageUrl
                          }
                          alt={
                            item
                              .product
                              .name
                          }
                          className="w-20 h-20 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center">
                          N/A
                        </div>
                      )}

                    </td>

                    <td className="p-3 border">
                      {
                        item.product
                          .name
                      }
                    </td>

                    <td className="p-3 border">
                      {item.product.tagNo}
                    </td>

                    <td className="p-3 border">
                      {item.product.designNo}
                    </td>

                    <td className="p-3 border">
                      {item.product.grossWeight} g
                    </td>

                    <td className="p-3 border">
                      {item.product.netWeight} g
                    </td>

                    <td className="p-3 border">
                      {item.product.totalStoneWeight} g
                    </td>

                    <td className="p-3 border">
                      {item.product.totalStonePcs}
                    </td>           
                    

                    <td className="p-3 border">
                      {
                        item.product
                          .metalType
                      }
                    </td>

                    <td className="p-3 border">
                      {
                        item.product
                          .purity
                      }
                    </td>

                    <td className="p-3 border">
                      {
                        item.quantity
                      }
                    </td>

                  </tr>
                )
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Summary */}

        <div className="bg-white rounded-xl shadow p-6">

            <h2 className="text-2xl font-bold mb-4">
                Quotation Summary
            </h2>

            <div className="space-y-3">

                <div className="flex justify-between">
                <span>
                    Total Products
                </span>

                <span>
                    {enquiry.items.length}
                </span>
                </div>

                <div className="flex justify-between">
                <span>
                    Total Quantity
                </span>

                <span>
                    {enquiry.items.reduce(
                    (sum, item) =>
                        sum + item.quantity,
                    0
                    )}
                </span>
                </div>

                <div className="flex justify-between font-bold text-lg">
                <span>
                    Estimated Value
                </span>

                <span>
                    ₹
                    {estimatedTotal.toFixed(
                    2
                    )}
                </span>
                </div>

            </div>

            <div className="flex justify-between">
              <span>Gross Weight</span>

              <span>
                {enquiry.items
                  .reduce(
                    (sum, item) =>
                      sum +
                      Number(
                        item.product.grossWeight || 0
                      ),
                    0
                  )
                  .toFixed(3)} g
              </span>
            </div>

            <div className="flex justify-between">
              <span>Net Weight</span>

              <span>
                {enquiry.items
                  .reduce(
                    (sum, item) =>
                      sum +
                      Number(
                        item.product.netWeight || 0
                      ),
                    0
                  )
                  .toFixed(3)} g
              </span>
            </div>

            <div className="flex justify-between">
              <span>Stone Weight</span>

              <span>
                {enquiry.items
                  .reduce(
                    (sum, item) =>
                      sum +
                      Number(
                        item.product.totalStoneWeight || 0
                      ),
                    0
                  )
                  .toFixed(3)} g
              </span>
            </div>

        </div>

    <div className="mt-8">

    <CreateQuotationForm
        enquiryId={enquiry.id}
        estimatedTotal={
        estimatedTotal
        }
    />

    </div>

    </div>
  );
}