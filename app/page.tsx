export const dynamic = "force-dynamic";
import Link from "next/link";

import Hero from "@/components/Hero";
import ProductGrid from "@/components/ProductGrid";

import { prisma } from "@/src/lib/prisma";

export default async function HomePage() {

  const products =
    await prisma.product.findMany({
      take: 100,
      orderBy: {
        createdAt: "desc",
      },
      where: {
        isDeleted: false,
      },
    });

  const categories =
    await prisma.category.findMany({
      orderBy: {
        name: "asc",
      },
    });

  const dealers =
    await prisma.user.findMany({
      where: {
        role: "CUSTOMER",
        status: "APPROVED",
      },

      select: {
        companyName: true,
        city: true,
      },

      take: 20,
    });

  const cities =
    new Set(
      dealers
        .map(
          (
            dealer
          ) => dealer.city
        )
        .filter(Boolean)
    );

  return (
    <main>
      <Hero />

      {/* Statistics */}

      <section className="bg-white border-b">

        <div className="max-w-7xl mx-auto px-6 py-8">

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">

            <div className="bg-yellow-50 border rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-yellow-700">
                {
                  dealers.length
                }+
              </div>

              <div className="text-gray-600">
                Approved Dealers
              </div>
            </div>

            <div className="bg-blue-50 border rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-blue-700">
                {
                  cities.size
                }+
              </div>

              <div className="text-gray-600">
                Cities
              </div>
            </div>

            <div className="bg-green-50 border rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-green-700">
                {
                  products.length
                }+
              </div>

              <div className="text-gray-600">
                Featured Designs
              </div>
            </div>

            <div className="bg-purple-50 border rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-purple-700">
                {
                  categories.length
                }+
              </div>

              <div className="text-gray-600">
                Categories
              </div>
            </div>

          </div>

        </div>

      </section>

      {/* Trusted Dealers */}

      <section className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-y">

        <div className="max-w-7xl mx-auto px-6 py-10">

          <h2 className="text-3xl font-bold text-center mb-8">
            Trusted Dealer Network
          </h2>

          <div className="flex gap-4 overflow-x-auto pb-2">

            {dealers.map(
              (
                dealer,
                index
              ) => (
                <div
                  key={index}
                  className="
                    min-w-[240px]
                    bg-white
                    rounded-xl
                    border
                    shadow-sm
                    p-5
                  "
                >
                  <div className="font-semibold text-lg">
                    🏢{" "}
                    {dealer.companyName ||
                      "Jewellery Dealer"}
                  </div>

                  <div className="text-gray-500 mt-2">
                    📍{" "}
                    {dealer.city ||
                      "Tamil Nadu"}
                  </div>
                </div>
              )
            )}

          </div>

        </div>

      </section>

      {/* Categories */}

      <section className="max-w-7xl mx-auto px-6 py-12">

        <h2 className="text-3xl font-bold mb-8">
          Shop By Category
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">

          {categories.map(
            (
              category
            ) => (
              <Link
                key={category.id}
                href={`/products?category=${category.name}`} scroll={false}
                className="
                  bg-white
                  border
                  rounded-xl
                  p-6
                  text-center
                  hover:shadow-md
                  transition
                "
              >
                <div className="font-semibold">
                  {category.name}
                </div>
              </Link>
            )
          )}

        </div>

      </section>

      {/* Featured Products */}

      <section className="max-w-7xl mx-auto px-6 pb-12">

        <h2 className="text-3xl font-bold mb-8">
          Featured Products
        </h2>

        <ProductGrid
          products={products}
        />

      </section>

    </main>
  );
}