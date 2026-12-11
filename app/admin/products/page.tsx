import Link from "next/link";
import { prisma } from "@/src/lib/prisma";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import { redirect } from "next/navigation";
import ProductTable from "@/components/ProductTable";

export default async function AdminProductsPage() {
  const session =
    await getServerSession(authOptions);

  if (
    !session ||
    (session.user as any)?.role !==
      "ADMIN"
  ) {
    redirect("/");
  }

  const products =
    await prisma.product.findMany({
      include: {
        category: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      where: {
        isDeleted: false,
      },
    });

  return (
    <div className="max-w-7xl mx-auto p-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">
          Product Management
        </h1>

        <div className="flex gap-3">
          <Link
            href="/admin/products/new"
            className="bg-blue-600 text-white px-5 py-3 rounded-lg"
          >
            Add Product
          </Link>

          <Link
            href="/admin/products/import"
            className="bg-green-600 text-white px-5 py-3 rounded-lg"
          >
            Import CSV
          </Link>

          <Link
            href="/api/admin/products/export"
            className="bg-purple-600 text-white px-5 py-3 rounded-lg"
          >
            Export CSV
          </Link>

          <Link
            href="/admin/products/delete"
            className="bg-red-600 text-white px-5 py-3 rounded-lg"
          >
            Delete CSV
          </Link>
          
        </div>
      </div>

      <ProductTable
        products={products}
      />

    </div>
  );
}