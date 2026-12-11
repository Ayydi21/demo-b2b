import { NextResponse } from "next/server";

import { prisma } from "@/src/lib/prisma";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export async function PUT(
  request: Request,
  { params }: Props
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

    const {
      status,
    } =
      await request.json();

    const validStatuses = [
      "DRAFT",
      "SENT",
      "ACCEPTED",
      "REJECTED",
    ];

    if (
      !validStatuses.includes(
        status
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid quotation status",
        },
        {
          status: 400,
        }
      );
    }

    const quotation =
      await prisma.quotation.update({
        where: {
          id,
        },

        data: {
          status,
        },
      });

    return NextResponse.json({
      success: true,

      quotation,
    });
  } catch (error) {
    console.error(
      "UPDATE QUOTATION STATUS ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to update quotation status",
      },
      {
        status: 500,
      }
    );
  }
}