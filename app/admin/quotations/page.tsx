import { prisma } from "@/src/lib/prisma";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { redirect } from "next/navigation";

import Link from "next/link";

import QuotationStatusForm from "@/components/QuotationStatusForm";

export default async function QuotationsPage() {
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

  const quotations =
    await prisma.quotation.findMany({
      include: {
        enquiry: {
          include: {
            user: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

  return (
    <div className="max-w-7xl mx-auto p-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">
          Quotations
        </h1>

        <div className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg">
          Total Quotes:{" "}
          {quotations.length}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">
                Quote No
              </th>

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
                Grand Total
              </th>

              <th className="p-4 text-left">
                Created
              </th>

              <th className="p-4 text-left">
                Action
              </th>

            </tr>
          </thead>

          <tbody>
            {quotations.map(
              (quotation) => (
                <tr
                  key={
                    quotation.id
                  }
                  className="border-t hover:bg-gray-50"
                >
                  <td className="p-4 font-medium">
                    {
                      quotation.quotationNumber
                    }
                  </td>

                  <td className="p-4">
                    {
                      quotation
                        .enquiry.user
                        .firstName
                    }{" "}
                    {
                      quotation
                        .enquiry.user
                        .lastName
                    }
                  </td>

                  <td className="p-4">
                    {quotation
                      .enquiry.user
                      .companyName ||
                      "-"}
                  </td>

                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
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
                      {
                        quotation.status
                      }
                    </span>
                  </td>

                  <td className="p-4">
                    ₹
                    {(
                      quotation.grandTotal ||
                      0
                    ).toFixed(
                      2
                    )}
                  </td>

                  <td className="p-4">
                    {new Date(
                      quotation.createdAt
                    ).toLocaleDateString()}
                  </td>

                  <td className="p-4">
                    <Link
                      href={`/admin/quotations/${quotation.id}`}
                      className="bg-blue-600 text-white px-3 py-2 rounded-lg"
                    >
                      View
                    </Link>
                  </td>

                </tr>
              )
            )}

            {quotations.length ===
              0 && (
              <tr>
                <td
                  colSpan={7}
                  className="p-10 text-center text-gray-500"
                >
                  No quotations
                  found.
                </td>
              </tr>
            )}
                

          </tbody>
        </table>
      </div>

      <div className="mt-10 grid md:grid-cols-4 gap-4">
        <div className="bg-white shadow rounded-xl p-6">
          <p className="text-gray-500">
            Draft
          </p>

          <p className="text-3xl font-bold text-yellow-600">
            {
              quotations.filter(
                (q) =>
                  q.status ===
                  "DRAFT"
              ).length
            }
          </p>
        </div>

        <div className="bg-white shadow rounded-xl p-6">
          <p className="text-gray-500">
            Sent
          </p>

          <p className="text-3xl font-bold text-blue-600">
            {
              quotations.filter(
                (q) =>
                  q.status ===
                  "SENT"
              ).length
            }
          </p>
        </div>

        <div className="bg-white shadow rounded-xl p-6">
          <p className="text-gray-500">
            Accepted
          </p>

          <p className="text-3xl font-bold text-green-600">
            {
              quotations.filter(
                (q) =>
                  q.status ===
                  "ACCEPTED"
              ).length
            }
          </p>
        </div>

        <div className="bg-white shadow rounded-xl p-6">
          <p className="text-gray-500">
            Rejected
          </p>

          <p className="text-3xl font-bold text-red-600">
            {
              quotations.filter(
                (q) =>
                  q.status ===
                  "REJECTED"
              ).length
            }
          </p>
        </div>
      </div>
    </div>
  );
}