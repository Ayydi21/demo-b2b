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
      formData.get("tagNo")?.toString();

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

    await prisma.product.update({
      where: {
        tagNo,
      },
      data: {
        isDeleted: false,
      },
    });

    return NextResponse.redirect(
      new URL(
        "/admin/products/deleted",
        request.url
      )
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to restore product",
      },
      {
        status: 500,
      }
    );
  }
}