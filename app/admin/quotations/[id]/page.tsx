import { prisma } from "@/src/lib/prisma";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { redirect } from "next/navigation";

import Link from "next/link";

import SendQuotationButton from "@/components/SendQuotationButton";

import QuotationStatusForm
from "@/components/QuotationStatusForm";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function QuotationDetailsPage({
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

  const quotation =
    await prisma.quotation.findUnique({
      where: {
        id,
      },

      include: {
        enquiry: {
          include: {
            user: true,

            items: {
              include: {
                product: true,
              },
            },
          },
        },
      },
    });

  if (!quotation) {
    redirect(
      "/admin/quotations"
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-10">

      <div className="flex justify-between items-start mb-8">

        <div>
          <h1 className="text-4xl font-bold">
            Quotation
          </h1>

          <p className="text-gray-500 mt-2">
            {
              quotation.quotationNumber
            }
          </p>
        </div>

        <span
          className={`px-4 py-2 rounded-full font-medium ${
            quotation.status ===
            "ACCEPTED"
              ? "bg-green-100 text-green-700"
              : quotation.status ===
                "REJECTED"
              ? "bg-red-100 text-red-700"
              : quotation.status ===
                "SENT"
              ? "bg-blue-100 text-blue-700"
              : "bg-yellow-100 text-yellow-700"
          }`}
        >
          {quotation.status}
        </span>

      </div>

      {/* Dealer */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">

        <h2 className="text-2xl font-bold mb-4">
          Dealer Details
        </h2>

        <div className="grid md:grid-cols-2 gap-4">

          <div>

            <p>
              <strong>
                Name:
              </strong>{" "}
              {
                quotation.enquiry
                  .user.firstName
              }{" "}
              {
                quotation.enquiry
                  .user.lastName
              }
            </p>

            <p>
              <strong>
                Company:
              </strong>{" "}
              {quotation.enquiry
                .user.companyName ||
                "-"}
            </p>

            <p>
              <strong>
                GST:
              </strong>{" "}
              {quotation.enquiry
                .user.gstNumber ||
                "-"}
            </p>

            <p>
              <strong>
                Business:
              </strong>{" "}
              {quotation.enquiry
                .user.businessType ||
                "-"}
            </p>

          </div>

          <div>

            <p>
              <strong>
                Email:
              </strong>{" "}
              {
                quotation.enquiry
                  .user.email
              }
            </p>

            <p>
              <strong>
                Phone:
              </strong>{" "}
              {
                quotation.enquiry
                  .user.phone
              }
            </p>

            <p>
              <strong>
                Location:
              </strong>{" "}
              {
                quotation.enquiry
                  .user.city
              }
              {quotation.enquiry
                .user.city &&
              quotation.enquiry
                .user.state
                ? ", "
                : ""}
              {
                quotation.enquiry
                  .user.state
              }
            </p>

          </div>

        </div>

      </div>

      {/* Products */}

      <div className="bg-white rounded-xl shadow p-6 mb-8">

        <h2 className="text-2xl font-bold mb-4">
          Products
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full border">

            <thead>

              <tr className="bg-gray-100">

                <th className="p-3 border">
                  Image
                </th>

                <th className="p-3 border">
                  Product
                </th>

                <th className="p-3 border">
                  Gross Weight
                </th>


                <th className="p-3 border">
                  Metal
                </th>

                <th className="p-3 border">
                  Purity
                </th>

                <th className="p-3 border">
                  Qty
                </th>

                <th className="p-4 text-left">
                    Action
                </th>

              </tr>

            </thead>

            <tbody>

              {quotation.enquiry.items.map(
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
                      {item.product.grossWeight} g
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

                    <td className="p-4">
                        <Link
                            href={`/quotations/${quotation.id}`}
                            className="
                            bg-blue-600
                            text-white
                            px-3
                            py-2
                            rounded-lg
                            "
                        >
                            View
                        </Link>
                    </td>

                  </tr>
                )
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* Quotation Summary */}

      <div className="bg-white rounded-xl shadow p-6">

        <h2 className="text-2xl font-bold mb-4">
          Quotation Summary
        </h2>

        <div className="space-y-3">

          <div className="flex justify-between">
            <span>
              Quote Number
            </span>

            <span>
              {
                quotation.quotationNumber
              }
            </span>
          </div>

          <div className="flex justify-between">
            <span>
              Grand Total
            </span>

            <span className="font-bold text-xl">
              ₹
              {(
                quotation.grandTotal ||
                0
              ).toFixed(2)}
            </span>
          </div>

          <div className="flex justify-between">
            <span>
              Status
            </span>

            <span>
              {
                quotation.status
              }
            </span>
          </div>

        </div>

        {quotation.notes && (
          <div className="mt-6">
            <h3 className="font-semibold mb-2">
              Notes
            </h3>

            <div className="bg-gray-50 rounded-lg p-4">
              {quotation.notes}
            </div>
          </div>
        )}

      </div>

        {/* Update Status */}

        {quotation.status ===
          "DRAFT" && (
          <div className="mt-8 bg-white rounded-xl shadow p-6">

            <h2 className="text-xl font-bold mb-4">
              Send Quotation
            </h2>

            <p className="text-gray-500 mb-4">
              Email this quotation to the dealer.
            </p>

            <SendQuotationButton
              quotationId={
                quotation.id
              }
            />

          </div>
        )}
    

    </div>
  );
}