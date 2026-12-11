import Link from "next/link";
import { prisma } from "@/src/lib/prisma";
import PermanentDeleteButton from "@/components/PermanentDeleteButton";

export default async function DeletedProductsPage() {
  const products =
    await prisma.product.findMany({
      where: {
        isDeleted: true,
      },
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold">
            Deleted Products
          </h1>

          <p className="text-gray-500 mt-2">
            Restore or permanently remove products.
          </p>
        </div>

        <Link
          href="/admin/products"
          className="bg-gray-800 text-white px-5 py-3 rounded-lg"
        >
          Back to Products
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        {products.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No deleted products found.
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="p-4 text-left">
                  Tag No
                </th>

                <th className="p-4 text-left">
                  Design No
                </th>

                <th className="p-4 text-left">
                  Product
                </th>

                <th className="p-4 text-left">
                  Category
                </th>

                <th className="p-4 text-left">
                  Price
                </th>

                <th className="p-4 text-left">
                  Stock
                </th>

                <th className="p-4 text-left">
                  Status
                </th>

                <th className="p-4 text-left">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {products.map(
                (product) => (
                  <tr
                    key={product.id}
                    className="border-b"
                  >
                    <td className="p-4">
                      {product.tagNo}
                    </td>

                    <td className="p-4">
                      {product.designNo}
                    </td>

                    <td className="p-4 font-medium">
                      {product.name}
                    </td>

                    <td className="p-4">
                      {product.category?.name ??
                        "-"}
                    </td>

                    <td className="p-4">
                      ₹
                      {product.price.toLocaleString()}
                    </td>

                    <td className="p-4">
                      {product.stockQty}
                    </td>

                    <td className="p-4">
                      <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                        Deleted
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2 flex-wrap">
                        {/* Restore */}

                        <form
                          action="/api/admin/products/restore"
                          method="POST"
                        >
                          <input
                            type="hidden"
                            name="tagNo"
                            value={product.tagNo}
                          />

                          <button
                            type="submit"
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                          >
                            Restore
                          </button>
                        </form>

                        {/* Permanent Delete */}

                        <PermanentDeleteButton
                          tagNo={product.tagNo}
                          productName={
                            product.name
                          }
                        />
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}