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

    const formData =
      await request.formData();

    const tagNo =
      formData
        .get("tagNo")
        ?.toString();

    if (!tagNo) {
      return NextResponse.json(
        {
          error:
            "Product Tag No is required",
        },
        {
          status: 400,
        }
      );
    }

    const product =
      await prisma.product.findUnique({
        where: {
          tagNo,
        },
        include: {
          orderItems: true,
          reviews: true,
          wishlists: true,
        },
      });

    if (!product) {
      return NextResponse.json(
        {
          error:
            "Product not found",
        },
        {
          status: 404,
        }
      );
    }

    if (!product.isDeleted) {
      return NextResponse.json(
        {
          error:
            "Product must be soft deleted before permanent deletion",
        },
        {
          status: 400,
        }
      );
    }

    if (
      product.orderItems.length > 0
    ) {
      return NextResponse.json(
        {
          error:
            "Cannot permanently delete a product that has order history",
        },
        {
          status: 400,
        }
      );
    }

    if (
      product.reviews.length > 0
    ) {
      return NextResponse.json(
        {
          error:
            "Cannot permanently delete a product that has reviews",
        },
        {
          status: 400,
        }
      );
    }

    if (
      product.wishlists.length > 0
    ) {
      await prisma.wishlist.deleteMany(
        {
          where: {
            productId:
              product.id,
          },
        }
      );
    }

    await prisma.product.delete({
      where: {
        tagNo,
      },
    });

    return NextResponse.redirect(
      new URL(
        "/admin/products/deleted",
        request.url
      )
    );
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          error?.message ||
          "Failed to permanently delete product",
      },
      {
        status: 500,
      }
    );
  }
}