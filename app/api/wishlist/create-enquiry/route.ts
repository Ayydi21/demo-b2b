import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import { prisma } from "@/src/lib/prisma";

export async function POST() {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          email: session.user.email,
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    const wishlistItems =
      await prisma.wishlist.findMany({
        where: {
          userId: user.id,
        },
        include: {
          product: true,
        },
      });

    if (
      wishlistItems.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "Wishlist is empty",
        },
        {
          status: 400,
        }
      );
    }

    const enquiry =
      await prisma.enquiry.create({
        data: {
          userId: user.id,

          items: {
            create:
              wishlistItems.map(
                (item) => ({
                  productId:
                    item.productId,

                  quantity: 1,
                })
              ),
          },
        },

        include: {
          items: true,
        },
      });

    await prisma.wishlist.deleteMany({
      where: {
        userId: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      enquiryId: enquiry.id,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to create enquiry",
      },
      {
        status: 500,
      }
    );
  }
}