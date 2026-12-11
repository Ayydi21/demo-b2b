import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

// GET Product by ID
export async function GET(
  request: Request,
  { params }: Params
) {
  try {
    const { id } = await params;

    const product =
      await prisma.product.findUnique({
        where: {
          id,
        },

        include: {
          category: true,
        },
      });

    if (!product) {
      return NextResponse.json(
        {
          error: "Product not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to fetch product",
      },
      {
        status: 500,
      }
    );
  }
}

// UPDATE Product
export async function PUT(
  request: Request,
  { params }: Params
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

    const { id } =
      await params;

    const body =
      await request.json();

    const product =
      await prisma.product.update({
        where: {
          id,
        },

        data: {
          name: body.name,

          description:
            body.description,

          imageUrl:
            body.imageUrl,

          categoryId:
            body.categoryId,

          // Jewellery Fields
         tagNo:
            body.tagNo,

          designNo:
            body.designNo,

          grossWeight:
            Number(
              body.grossWeight || 0
            ),

          netWeight:
            Number(
              body.netWeight || 0
            ),

          metalType:
            body.metalType ||
            "Gold",

          purity:
            body.purity ||
            "22KT",

          makingCharge:
            Number(
              body.makingCharge || 0
            ),

          wastagePercent:
            Number(
              body.wastagePercent || 0
            ),

          // Keep temporarily
          price:
            Number(
              body.price || 0
            ),

          stockQty:
            Number(
              body.stockQty || 0
            ),
        },
      });

    return NextResponse.json(
      product
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to update product",
      },
      {
        status: 500,
      }
    );
  }
}

// DELETE Product
export async function DELETE(
  request: Request,
  { params }: Params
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

    const { id } = await params;

    await prisma.product.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to delete product",
      },
      {
        status: 500,
      }
    );
  }
}