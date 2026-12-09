import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/prisma";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: {
        id,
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

    const updatedUser =
      await prisma.user.update({
        where: {
          id,
        },
        data: {
          status: "APPROVED",
          isActive: true,
        },
      });

    return NextResponse.json({
      success: true,
      message:
        "User approved successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error(
      "APPROVE USER ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to approve user",
      },
      {
        status: 500,
      }
    );
  }
}