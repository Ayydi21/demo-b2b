import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

export async function POST(
  req: Request
) {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    if (!session) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    if (
      (session.user as any)?.role ===
      "ADMIN"
    ) {
      return NextResponse.json(
        {
          error:
            "Admins cannot use wishlist",
        },
        {
          status: 403,
        }
      );
    }

    const userId =
      (session.user as any)?.id;

    if (!userId) {
      return NextResponse.json(
        {
          error:
            "User ID not found in session",
        },
        {
          status: 401,
        }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          id: userId,
        },
      });

    if (!user) {
      console.error(
        "Wishlist Error: User not found",
        userId
      );

      return NextResponse.json(
        {
          error:
            "User record not found in database",
          userId,
        },
        {
          status: 400,
        }
      );
    }

    const body =
      await req.json();

    if (!body?.productId) {
      return NextResponse.json(
        {
          error:
            "Product ID is required",
        },
        {
          status: 400,
        }
      );
    }

    const product =
      await prisma.product.findFirst({
        where: {
          id: body.productId,
          isDeleted: false,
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

    const existing =
      await prisma.wishlist.findFirst({
        where: {
          userId,
          productId:
            body.productId,
        },
      });

    if (existing) {
      return NextResponse.json(
        {
          error:
            "Product already exists in wishlist",
        },
        {
          status: 400,
        }
      );
    }

    const item =
      await prisma.wishlist.create({
        data: {
          userId,
          productId:
            body.productId,
        },
      });

    return NextResponse.json(
      item
    );
  } catch (error) {
    console.error(
      "Wishlist Error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to add wishlist item",
      },
      {
        status: 500,
      }
    );
  }
}