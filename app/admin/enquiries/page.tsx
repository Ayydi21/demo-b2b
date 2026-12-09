import { prisma } from "@/src/lib/prisma";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { redirect } from "next/navigation";

import Link from "next/link";

export default async function AdminEnquiriesPage() {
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

  const enquiries =
    await prisma.enquiry.findMany({
      include: {
        user: true,

        items: {
          include: {
            product: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

  return (
    <div className="max-w-7xl mx-auto p-10">
        <h1 className="text-4xl font-bold">
          Dealer Enquiries
        </h1>

      <div className="flex justify-between items-center mb-8">   
        <div className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg">
          Total: {enquiries.length}
        </div>
        <div className="grid md:grid-cols-4 gap-4 mt-6 mb-8">

          <div className="bg-white shadow rounded-xl p-5">
            <p className="text-gray-500">
              New
            </p>

            <p className="text-3xl font-bold">
              {
                enquiries.filter(
                  (e) =>
                    e.status ===
                    "NEW"
                ).length
              }
            </p>
          </div>

          <div className="bg-white shadow rounded-xl p-5">
            <p className="text-gray-500">
              Contacted
            </p>

            <p className="text-3xl font-bold">
              {
                enquiries.filter(
                  (e) =>
                    e.status ===
                    "CONTACTED"
                ).length
              }
            </p>
          </div>

          <div className="bg-white shadow rounded-xl p-5">
            <p className="text-gray-500">
              Quotation Sent
            </p>

            <p className="text-3xl font-bold">
              {
                enquiries.filter(
                  (e) =>
                    e.status ===
                    "QUOTATION_SENT"
                ).length
              }
            </p>
          </div>

          <div className="bg-white shadow rounded-xl p-5">
            <p className="text-gray-500">
              Confirmed
            </p>

            <p className="text-3xl font-bold">
              {
                enquiries.filter(
                  (e) =>
                    e.status ===
                    "ORDER_CONFIRMED"
                ).length
              }
            </p>
          </div>

        </div>
      </div>

      {enquiries.length === 0 ? (
        <div className="bg-white border rounded-xl p-8 text-center">
          No enquiries received yet.
        </div>
      ) : (
        <div className="space-y-6">
          {enquiries.map(
            (enquiry) => (
              <div
                key={enquiry.id}
                className="bg-white border rounded-xl p-6 shadow-sm"
              >
                <div className="flex flex-wrap justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-xl font-bold">
                      Enquiry #
                      {enquiry.id.slice(
                        0,
                        8
                      )}
                    </h2>

                    <p className="text-gray-500">
                      {new Date(
                        enquiry.createdAt
                      ).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <span
                      className={`px-3 py-1 rounded-full font-medium ${
                        enquiry.status === "NEW"
                          ? "bg-yellow-100 text-yellow-700"
                          : enquiry.status ===
                            "CONTACTED"
                          ? "bg-blue-100 text-blue-700"
                          : enquiry.status ===
                            "QUOTATION_SENT"
                          ? "bg-purple-100 text-purple-700"
                          : enquiry.status ===
                            "ORDER_CONFIRMED"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {enquiry.status}
                    </span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <h3 className="font-semibold mb-2">
                      Dealer Details
                    </h3>

                    <p>
                      <strong>
                        Name:
                      </strong>{" "}
                      {
                        enquiry.user
                          .firstName
                      }{" "}
                      {
                        enquiry.user
                          .lastName
                      }
                    </p>

                    <p>
                      <strong>
                        Email:
                      </strong>{" "}
                      {
                        enquiry.user
                          .email
                      }
                    </p>

                    <p>
                      <strong>
                        Phone:
                      </strong>{" "}
                      {
                        enquiry.user
                          .phone
                      }
                    </p>

                    <p>
                      <strong>
                        Company:
                      </strong>{" "}
                      {enquiry.user
                        .companyName ||
                        "-"}
                    </p>

                    <p>
                      <strong>
                        GST:
                      </strong>{" "}
                      {enquiry.user
                        .gstNumber ||
                        "-"}
                    </p>

                    <p>
                      <strong>Business:</strong>{" "}
                      {enquiry.user.businessType ||
                        "-"}
                    </p>

                    <p>
                      <strong>Location:</strong>{" "}
                      {enquiry.user.city || "-"}
                      {enquiry.user.city &&
                      enquiry.user.state
                        ? ", "
                        : ""}
                      {enquiry.user.state || ""}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">
                      Notes
                    </h3>

                    <div className="bg-gray-50 rounded-lg p-3 min-h-[100px]">
                      {enquiry.notes ||
                        "No notes provided"}
                    </div>
                  </div>

                  <div className="mt-4">

                    {enquiry.status === "NEW" ||
                    enquiry.status === "CONTACTED" ? (
                      <Link
                        href={`/admin/enquiries/${enquiry.id}/quote`}
                        className="
                          bg-orange-600
                          text-white
                          px-4
                          py-2
                          rounded-lg
                          inline-block
                        "
                      >
                        📧 Generate & Send Quotation
                      </Link>
                    ) : enquiry.status ===
                      "QUOTATION_SENT" ? (
                      <span
                        className="
                          bg-purple-100
                          text-purple-700
                          px-4
                          py-2
                          rounded-lg
                          inline-block
                          font-medium
                        "
                      >
                        ✅ Quotation Sent
                      </span>
                    ) : enquiry.status ===
                      "ORDER_CONFIRMED" ? (
                      <span
                        className="
                          bg-green-100
                          text-green-700
                          px-4
                          py-2
                          rounded-lg
                          inline-block
                          font-medium
                        "
                      >
                        ✅ Order Confirmed
                      </span>
                    ) : (
                      <span
                        className="
                          bg-gray-100
                          text-gray-700
                          px-4
                          py-2
                          rounded-lg
                          inline-block
                          font-medium
                        "
                      >
                        Closed
                      </span>
                    )}

                  </div>

                </div>

                <div className="flex gap-3 mt-4 flex-wrap">
                  <a
                    href={`tel:${enquiry.user.phone}`}
                    className="
                      bg-blue-600
                      text-white
                      px-4
                      py-2
                      rounded-lg
                    "
                  >
                    📞 Call
                  </a>

                  <a
                    href={`https://wa.me/${enquiry.user.phone.replace(
                      /\D/g,
                      ""
                    )}`}
                    target="_blank"
                    className="
                      bg-green-600
                      text-white
                      px-4
                      py-2
                      rounded-lg
                    "
                  >
                    💬 WhatsApp
                  </a>

                  <a
                    href={`mailto:${enquiry.user.email}`}
                    className="
                      bg-purple-600
                      text-white
                      px-4
                      py-2
                      rounded-lg
                    "
                  >
                    📧 Email
                  </a>
                </div>

                <h3 className="font-semibold mb-3">
                  Requested Products
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full border">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="text-left p-3 border">
                        Image
                      </th>

                      <th className="text-left p-3 border">
                        Product
                      </th>

                        <th className="text-left p-3 border">
                        Gross Weight
                      </th>


                        <th className="text-left p-3 border">
                          Metal
                        </th>

                        <th className="text-left p-3 border">
                          Purity
                        </th>

                        <th className="text-left p-3 border">
                          Qty
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {enquiry.items.map(
                        (item) => (
                          <tr
                            key={
                              item.id
                            }
                          >
                            <td className="p-3 border">
                              {item.product.imageUrl ? (
                                <img
                                  src={item.product.imageUrl}
                                  alt={item.product.name}
                                  className="
                                    w-20
                                    h-20
                                    object-cover
                                    rounded-lg
                                    border
                                  "
                                />
                              ) : (
                                <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center">
                                  N/A
                                </div>
                              )}
                            </td>
                            <td className="p-3 border">
                              {
                                item
                                  .product
                                  .name
                              }
                            </td>

                            <td className="p-3 border">
                              {item.product.grossWeight} g
                            </td>

                            <td className="p-3 border">
                              {
                                item
                                  .product
                                  .metalType
                              }
                            </td>

                            <td className="p-3 border">
                              {
                                item
                                  .product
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
            )
          )}
        </div>
      )}
    </div>
  );
}