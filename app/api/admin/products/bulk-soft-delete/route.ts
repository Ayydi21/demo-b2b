import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

export async function POST(
  request: Request
) {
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

    const body =
      await request.json();

    const ids =
      body?.ids as string[];

    if (
      !ids ||
      !Array.isArray(ids) ||
      ids.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "No products selected",
        },
        {
          status: 400,
        }
      );
    }

    const products =
      await prisma.product.findMany({
        where: {
          id: {
            in: ids,
          },
          isDeleted: false,
        },
      });

    if (
      products.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "No valid products found",
        },
        {
          status: 404,
        }
      );
    }

    const result =
      await prisma.product.updateMany(
        {
          where: {
            id: {
              in: ids,
            },
            isDeleted: false,
          },
          data: {
            isDeleted: true,
          },
        }
      );

    return NextResponse.json({
      success: true,
      deleted:
        result.count,
      message: `${result.count} product(s) moved to Deleted Products.`,
    });
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          error?.message ||
          "Failed to delete products",
      },
      {
        status: 500,
      }
    );
  }
}