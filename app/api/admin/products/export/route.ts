import { prisma } from "@/src/lib/prisma";

import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

export async function GET() {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    if (
      !session ||
      (session.user as any)?.role !==
        "ADMIN"
    ) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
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

    const headers = [
      "tagNo",
      "designNo",
      "name",
      "purity",
      "grossWeight",
      "netWeight",
      "price",
      "stockQty",
      "category",
      "imageUrl",
      "description",
    ];

    const rows = products.map(
      (product) => [
        product.tagNo ?? "",
        product.designNo ?? "",
        product.name,
        product.description ?? "",
        product.price,
        product.stockQty,
        product.category?.name ?? "",
        product.imageUrl ?? "",
      ]
    );

    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        row
          .map((value) =>
            `"${String(value).replace(
              /"/g,
              '""'
            )}"`
          )
          .join(",")
      ),
    ].join("\n");

    return new Response(csv, {
      headers: {
        "Content-Type":
          "text/csv",
        "Content-Disposition":
          'attachment; filename="products-export.csv"',
      },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to export products",
      },
      {
        status: 500,
      }
    );
  }
}