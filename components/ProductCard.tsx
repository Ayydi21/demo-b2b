import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import AddToWishlistButton from "@/components/AddToWishlistButton";

interface ProductCardProps {
  product: {
    totalStoneWeight?: number | null;
    id: string;
    tagNo?: string | null;
    designNo?: string | null;
    name: string;

    imageUrl?: string | null;

    grossWeight?: number | null;

    netWeight?: number | null;

    metalType?: string | null;

    purity?: string | null;

    stockQty: number;

    category?: {
      name: string;
    } | null;
  };
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow border hover:shadow-lg transition-all duration-300">

      <div className="relative">

        <Link href={`/products/${product.id}`}>
          <div className="aspect-square bg-gray-100 overflow-hidden">

            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover hover:scale-105 transition duration-300"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                No Image
              </div>
            )}

          </div>
        </Link>

        <div className="absolute top-3 right-3 z-10">
          <AddToWishlistButton
            productId={product.id}
          />
        </div>

      </div>

      <div className="p-4">

        <Link href={`/products/${product.id}`}>
          <h3 className="text-2xl font-bold hover:text-amber-600 transition">
            {product.name
              .toLowerCase()
              .replace(
                /\b\w/g,
                (c) =>
                  c.toUpperCase()
            )}
          </h3>
        </Link>

        <div className="mt-2 flex gap-2 flex-wrap">
          {product.purity && (
            <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700 font-medium">
              {product.purity}
            </span>
          )}

          {product.metalType && (
            <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700 font-medium">
              {product.metalType}
            </span>
          )}
        </div>

        <div className="mt-3 text-sm">

          <div className="flex justify-between py-1">
            <span className="text-gray-500">
              Tag No
            </span>

            <span className="font-semibold">
              {product.tagNo || "-"}
            </span>
          </div>

          <div className="flex justify-between py-1">
            <span className="text-gray-500">
              Design No
            </span>

            <span className="font-semibold">
              {product.designNo || "-"}
            </span>
          </div>

          {(product.totalStoneWeight ?? 0) > 0 && (
            <div className="mt-2">
              <span className="inline-flex items-center px-2 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-medium">
                💎 {product.totalStoneWeight} g Stone
              </span>
            </div>
          )}

        </div>

        <div className="mt-3 rounded-xl bg-gray-50 p-3">

          <div className="flex justify-between text-sm">
            <span className="text-gray-500">
              Gross Wt
            </span>

            <span className="font-semibold">
              {product.grossWeight ?? 0} g
            </span>
          </div>

          <div className="flex justify-between text-sm mt-1">
            <span className="text-gray-500">
              Net Wt
            </span>

            <span className="font-semibold">
              {product.netWeight ?? 0} g
            </span>
          </div>

          {(product.totalStoneWeight ?? 0) > 0 && (
            <div className="flex justify-between text-sm mt-1">

              <span className="text-gray-600">
                Stone
              </span>

              <span className="font-semibold text-gray-700">
                {product.totalStoneWeight} g
              </span>

            </div>
          )}

        </div>

        <div className="mt-3">
          {product.stockQty === 0 ? (
            <span className="inline-flex px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm font-medium">
              Out Of Stock
            </span>
          ) : (
            <span className="inline-flex px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
              In Stock ({product.stockQty})
            </span>
          )}
        </div>

        <div className="mt-3 text-center">
          <div className="mt-3">
            <AddToCartButton
              product={product}
            />
          </div>
        </div>

      </div>
    </div>
  );
}