import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import ProductFilters from "@/components/ProductFilters";
import SearchBar from "@/components/SearchBar";
import CategorySidebar from "@/components/CategorySidebar";
import { prisma } from "@/src/lib/prisma";

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    page?: string;
    limit?: string;
    sort?: string;
  }>;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;

  const search =
    params.search || "";

  const category =
    params.category || "";

  const currentPage = Number(
    params.page || "1"
  );

  const pageSize = Number(
    params.limit || "12"
  );

  const sort =
    params.sort || "latest";

  const whereClause = {
    isDeleted: false,

    ...(search && {
      name: {
        contains: search,
        mode: "insensitive" as const,
      },
    }),

    ...(category && {
      category: {
        name: category,
      },
    }),
  };


  const totalProducts =
    await prisma.product.count({
      where: whereClause,
    });

  const orderBy =
  sort === "weightAsc"
    ? {
        grossWeight:
          "asc" as const,
      }
    : sort ===
      "weightDesc"
    ? {
        grossWeight:
          "desc" as const,
      }
    : sort ===
      "nameAsc"
    ? {
        name: "asc" as const,
      }
    : sort ===
      "nameDesc"
    ? {
        name: "desc" as const,
      }
    : {
        updatedAt:
          "desc" as const,
      };

  const products =
    await prisma.product.findMany({
      where: whereClause,

      include: {
        category: true,
      },

      orderBy,

      skip:
        (currentPage - 1) *
        pageSize,

      take: pageSize,
    });

  const totalPages = Math.max(
    1,
    Math.ceil(
      totalProducts /
        pageSize
    )
  );

  return (
    <div className="max-w-7xl mx-auto p-10">
      <h1 className="text-4xl font-bold mb-8">
        Products
      </h1>

      <div className="mb-8">
        <SearchBar />
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        <div>
          <CategorySidebar />
        </div>

        <div className="lg:col-span-3">
          {category && (
            <div className="mb-4">
              <span className="bg-blue-100 text-blue-700 px-3 py-2 rounded-full">
                Category: {category}
              </span>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
            <div className="text-sm text-gray-600">
              Showing{" "}
              <strong>
                {products.length}
              </strong>{" "}
              of{" "}
              <strong>
                {totalProducts}
              </strong>{" "}
              products
            </div>

            <ProductFilters
              search={search}
              category={category}
              sort={sort}
              pageSize={pageSize}
            />
          </div>

          <ProductGrid
            products={products}
          />

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10 flex-wrap">
              {currentPage > 1 && (
                <Link
                  href={`/products?page=${
                    currentPage - 1
                  }&limit=${pageSize}&sort=${sort}&search=${search}&category=${category}`}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                  Previous
                </Link>
              )}

              {Array.from(
                {
                  length:
                    totalPages,
                },
                (_, i) => i + 1
              ).map((page) => (
                <Link
                  key={page}
                  href={`/products?page=${page}&limit=${pageSize}&sort=${sort}&search=${search}&category=${category}`}
                  className={`px-4 py-2 rounded-lg border ${
                    page ===
                    currentPage
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white hover:bg-gray-100"
                  }`}
                >
                  {page}
                </Link>
              ))}

              {currentPage <
                totalPages && (
                <Link
                  href={`/products?page=${
                    currentPage + 1
                  }&limit=${pageSize}&sort=${sort}&search=${search}&category=${category}`}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                  Next
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}