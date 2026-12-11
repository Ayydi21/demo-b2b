import { prisma } from "@/src/lib/prisma";
import RemoveWishlistButton from "@/components/RemoveWishlistButton";
import AddWishlistItemToCartButton from "@/components/AddWishlistItemToCartButton";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { redirect } from "next/navigation";

import ShareWishlistButton from "@/components/ShareWishlistButton";
import CreateEnquiryButton from "@/components/CreateEnquiryButton";

export default async function WishlistPage() {
  const session =
    await getServerSession(
      authOptions
    );

  if (!session) {
    redirect("/login");
  }

  const wishlistProducts =
    await prisma.wishlist.findMany({
      where: {
        product: {
          isDeleted: false,
        },
      },

      include: {
        product: {
          include: {
            category: true,
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

 

  return (
    <div className="max-w-7xl mx-auto p-8">

      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <h1 className="text-4xl font-bold">
          My Wishlist ❤️
        </h1>

        {wishlistProducts.length >
          0 && (
          <div className="flex gap-3 flex-wrap">
            <ShareWishlistButton />

            <CreateEnquiryButton />
          </div>
        )}
      </div>

      {wishlistProducts.length ===
      0 ? (
        <div className="bg-white border rounded-xl p-10 text-center">
          No wishlist items yet.
        </div>
      ) : (
        <div className="space-y-5">

          {wishlistProducts.map(
            (item) => {
              if (
                !item.product
              ) {
                return null;
              }

              return (
                <div
                  key={item.id}
                  className="
                    bg-white
                    border
                    rounded-2xl
                    p-5
                    shadow-sm
                    hover:shadow-md
                    transition
                  "
                >

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">

                    <div className="flex gap-5">

                      <img
                        src={
                          item.product
                            .imageUrl ||
                          "https://via.placeholder.com/120"
                        }
                        alt={
                          item.product
                            .name
                        }
                        className="
                          w-28
                          h-28
                          object-cover
                          rounded-xl
                          border
                        "
                      />

                      <div>

                        <h2 className="text-2xl font-bold">
                          {
                            item
                              .product
                              .name
                          }
                        </h2>

                        {item.product
                          .category && (
                          <p className="text-gray-500">
                            {
                              item
                                .product
                                .category
                                .name
                            }
                          </p>
                        )}

                        <div className="flex gap-2 mt-3 flex-wrap">

                          {item.product
                            .purity && (
                            <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700 font-medium">
                              {
                                item
                                  .product
                                  .purity
                              }
                            </span>
                          )}

                        </div>

                        <div className="mt-3 space-y-1 text-sm">

                          <p>
                            <span className="text-gray-500">
                              Tag No:
                            </span>{" "}
                            <span className="font-semibold">
                              {
                                item
                                  .product
                                  .tagNo
                              }
                            </span>
                          </p>

                          <p>
                            <span className="text-gray-500">
                              Design No:
                            </span>{" "}
                            <span className="font-semibold">
                              {
                                item
                                  .product
                                  .designNo
                              }
                            </span>
                          </p>

                          <p>
                            <span className="text-gray-500">
                              Gross Weight:
                            </span>{" "}
                            <span className="font-semibold">
                              {
                                item
                                  .product
                                  .grossWeight
                              }
                              g
                            </span>
                          </p>

                          <p>
                            <span className="text-gray-500">
                              Net Weight:
                            </span>{" "}
                            <span className="font-semibold">
                              {
                                item
                                  .product
                                  .netWeight
                              }
                              g
                            </span>
                          </p>

                        </div>

                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">

                      <AddWishlistItemToCartButton
                        product={{
                          id: item
                            .product
                            .id,

                          name: item
                            .product
                            .name,

                          price: item
                            .product
                            .price,
                        }}
                      />

                      <RemoveWishlistButton
                        wishlistId={
                          item.id
                        }
                      />

                    </div>

                  </div>

                </div>
              );
            }
          )}

        </div>
      )}
    </div>
  );
}