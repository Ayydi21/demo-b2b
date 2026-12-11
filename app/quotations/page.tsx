import { prisma } from "@/src/lib/prisma";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { redirect } from "next/navigation";

import Link from "next/link";

export default async function QuotationsPage() {
  const session =
    await getServerSession(
      authOptions
    );

  if (
    !session ||
    !(session.user as any)?.id
  ) {
    redirect("/login");
  }

  const quotations =
    await prisma.quotation.findMany({
      where: {
        enquiry: {
          userId:
            (session.user as any)
              .id,
        },
      },

      include: {
        enquiry: true,
      },

      orderBy: {
        createdAt: "desc",
      },
    });

  return (
    <div className="max-w-7xl mx-auto p-10">

      <div className="flex justify-between items-center mb-8">

        <h1 className="text-4xl font-bold">
          My Quotations
        </h1>

        <div className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg">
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
                Amount
              </th>

              <th className="p-4 text-left">
                Status
              </th>

              <th className="p-4 text-left">
                Date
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
                  className="border-t"
                >

                  <td className="p-4 font-medium">
                    {
                      quotation.quotationNumber
                    }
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
                    {new Date(
                      quotation.createdAt
                    ).toLocaleDateString()}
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

            {quotations.length ===
              0 && (
              <tr>
                <td
                  colSpan={4}
                  className="p-10 text-center text-gray-500"
                >
                  No quotations
                  available.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}