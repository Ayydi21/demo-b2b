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
        user: true,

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

        <div className="grid md:grid-cols-2 gap-4">

          <div>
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
                <strong>Status:</strong>{" "}
                {enquiry.status}
            </p>
          </div>          

          <div>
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
                Location:
              </strong>{" "}
              {
                enquiry.user.city
              }
              {enquiry.user.city &&
              enquiry.user.state
                ? ", "
                : ""}
              {
                enquiry.user
                  .state
              }
            </p>

            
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
                  Gross Weight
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