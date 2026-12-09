import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import bcrypt from "bcryptjs";

export async function POST(
  req: Request
) {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    const userId =
      (session?.user as any)?.id;

    if (!userId) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const {
      currentPassword,
      newPassword,
    } = await req.json();

    const user =
      await prisma.user.findUnique(
        {
          where: {
            id: userId,
          },
        }
      );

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

    const valid =
      await bcrypt.compare(
        currentPassword,
        user.passwordHash
      );

    if (!valid) {
      return NextResponse.json(
        {
          error:
            "Current password is incorrect",
        },
        {
          status: 400,
        }
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        newPassword,
        10
      );

    await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        passwordHash:
          hashedPassword,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to update password",
      },
      {
        status: 500,
      }
    );
  }
}