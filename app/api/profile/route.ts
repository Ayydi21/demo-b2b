import { NextResponse } from "next/server";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { prisma } from "@/src/lib/prisma";

export async function GET() {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    if (
      !session ||
      !(session.user as any)?.id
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

    const user =
      await prisma.user.findUnique({
        where: {
          id: (session.user as any)
            .id,
        },

        select: {
          firstName: true,
          lastName: true,

          email: true,

          phone: true,

          companyName: true,

          gstNumber: true,

          businessType: true,

          city: true,

          state: true,
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          error:
            "User not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(
      user
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to load profile",
      },
      {
        status: 500,
      }
    );
  }
}

export async function PUT(
  request: Request
) {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    if (
      !session ||
      !(session.user as any)?.id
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

    const updatedUser =
      await prisma.user.update({
        where: {
          id: (session.user as any)
            .id,
        },

        data: {
          firstName:
            body.firstName,

          lastName:
            body.lastName,

          phone:
            body.phone,

          companyName:
            body.companyName,

          gstNumber:
            body.gstNumber,

          businessType:
            body.businessType,

          city:
            body.city,

          state:
            body.state,
        },

        select: {
          id: true,

          firstName: true,

          lastName: true,

          phone: true,

          companyName: true,

          gstNumber: true,

          businessType: true,

          city: true,

          state: true,
        },
      });

    return NextResponse.json({
      success: true,

      user: updatedUser,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to update profile",
      },
      {
        status: 500,
      }
    );
  }
}