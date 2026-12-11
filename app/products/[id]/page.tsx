import { prisma } from "@/src/lib/prisma";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import AddToWishlistButton from "@/components/AddToWishlistButton";
import AddReviewForm from "@/components/AddReviewForm";

interface ProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { id } = await params;

  const product =
    await prisma.product.findUnique({
      where: {
        id,
      },

      include: {
        reviews: true,
        category: true,
        stones: true,
      },
    });

  if (!product) {
    notFound();
  }

  const averageRating =
    product.reviews.length > 0
      ? (
          product.reviews.reduce(
            (sum, review) => sum + review.rating,
            0
          ) / product.reviews.length
        ).toFixed(1)
      : "0.0";

  return (
    <main className="max-w-7xl mx-auto px-6 py-10">
      <div className="grid lg:grid-cols-2 gap-10">

        <div className="relative">

          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full rounded-xl h-[500px] object-cover"
            />
          ) : (
            <div className="h-[500px] bg-gray-200 rounded-xl flex items-center justify-center">
              No Image Available
            </div>
          )}

          <div className="absolute top-4 right-4 z-10">
            <AddToWishlistButton
              productId={product.id}
            />
          </div>

        </div>

        <div>

          <h1 className="text-5xl font-bold">
            {product.name}
          </h1>

          {product.category && (
            <p className="text-gray-500 mt-2">
              Category: {product.category.name}
            </p>
          )}

          <div className="mt-6 bg-gray-50 border rounded-xl p-5">
            <div className="grid grid-cols-2 gap-4">

              <div>
                <p className="text-sm text-gray-500">
                  Metal
                </p>

                <p className="font-semibold">
                  {product.metalType || "-"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Purity
                </p>

                <p className="font-semibold">
                  {product.purity || "-"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Tag No
                </p>

                <p className="font-semibold">
                  {product.tagNo}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Design No
                </p>

                <p className="font-semibold">
                  {product.designNo}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Gross Weight
                </p>

                <p className="font-semibold text-blue-700">
                  {product.grossWeight} g
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Net Weight
                </p>

                <p className="font-semibold text-green-700">
                  {product.netWeight} g
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Stone Weight
                </p>

                <p className="font-semibold text-purple-700">
                  {product.totalStoneWeight || 0}
                  g
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Stone PCS
                </p>

                <p className="font-semibold">
                  {product.totalStonePcs || 0}
                </p>
              </div>

              

            </div>
          </div>

          <p className="mt-8 text-gray-600">
            {product.description ||
              "No description available"}
          </p>

          {/* Rating Summary */}
          <div className="mt-6">
            <p className="text-2xl text-yellow-500 font-bold">
              ⭐ {averageRating} / 5
            </p>

            <p className="text-gray-500">
              {product.reviews.length} Review
              {product.reviews.length !== 1 ? "s" : ""}
            </p>
          </div>

          {/* Stock Status */}
          <div className="mt-8">
            {product.stockQty === 0 ? (
              <p className="text-red-600 font-bold text-lg">
                ❌ Out Of Stock
              </p>
            ) : product.stockQty <= 3 ? (
              <p className="text-orange-500 font-bold text-lg">
                ⚠ Only {product.stockQty} Left
              </p>
            ) : (
              <p className="text-green-600 font-bold text-lg">
                ✅ In Stock ({product.stockQty})
              </p>
            )}
          </div>

          {/* Buttons */}
          <div className="mt-10 flex gap-4 flex-wrap">

            {product.stockQty === 0 ? (
              <button
                disabled
                className="bg-gray-400 text-white px-8 py-3 rounded-lg cursor-not-allowed"
              >
                Out Of Stock
              </button>
            ) : (
              <AddToCartButton
                product={{
                  id: product.id,
                  name: product.name,
                  price: product.price,
                  quantity: 1,
                }}
              />
            )}


          </div>

        </div>

      </div>

      {product.stones.length > 0 && (
        <div className="mt-12">

          <h2 className="text-3xl font-bold mb-6">
            Stone Details
          </h2>

          <div className="overflow-x-auto">

            <table className="w-full border rounded-xl overflow-hidden">

              <thead className="bg-gray-100">

                <tr>

                  <th className="p-3 border">
                    #
                  </th>

                  <th className="p-3 border">
                    Code
                  </th>

                  <th className="p-3 border">
                    Size
                  </th>

                  <th className="p-3 border">
                    PCS
                  </th>

                  <th className="p-3 border">
                    Weight
                  </th>

                  <th className="p-3 border">
                    Cost
                  </th>

                  <th className="p-3 border">
                    MRP
                  </th>

                </tr>

              </thead>

              <tbody>

                {product.stones.map(
                  (stone) => (
                    <tr key={stone.id}>

                      <td className="p-3 border">
                        {stone.lineNumber}
                      </td>

                      <td className="p-3 border">
                        {stone.stoneCode}
                      </td>

                      <td className="p-3 border">
                        {stone.stoneSize}
                      </td>

                      <td className="p-3 border">
                        {stone.pcs}
                      </td>

                      <td className="p-3 border">
                        {stone.stoneWeight}
                      </td>

                      <td className="p-3 border">
                        {stone.stoneCost}
                      </td>

                      <td className="p-3 border">
                        {stone.stoneMrp}
                      </td>

                    </tr>
                  )
                )}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {/* Reviews Section */}
      <div className="mt-16">

        <h2 className="text-3xl font-bold mb-6">
          Reviews
        </h2>

        {product.reviews.length === 0 ? (
          <p className="text-gray-500">
            No reviews yet.
          </p>
        ) : (
          <div className="space-y-4">

            {product.reviews.map((review) => (
              <div
                key={review.id}
                className="border rounded-lg p-4 bg-white"
              >
                <p className="text-yellow-500 text-xl">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </p>

                <p className="mt-2 text-gray-700">
                  {review.comment}
                </p>

                <p className="text-sm text-gray-500 mt-2">
                  {new Date(
                    review.createdAt
                  ).toLocaleDateString()}
                </p>
              </div>
            ))}

          </div>
        )}

        <AddReviewForm
          productId={product.id}
        />

      </div>

    </main>
  );
}