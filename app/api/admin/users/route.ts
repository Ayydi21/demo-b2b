import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";

import bcrypt from "bcryptjs";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

export async function GET() {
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

    const users =
      await prisma.user.findMany({
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      });

    return NextResponse.json(
      users
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Failed to fetch users",
      },
      {
        status: 500,
      }
    );
  }
}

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

    if (!body.phone?.trim()) {
      return NextResponse.json(
        {
          error:
            "Phone number is required",
        },
        {
          status: 400,
        }
      );
    }

    const emailExists =
      await prisma.user.findUnique({
        where: {
          email: body.email,
        },
      });

    if (emailExists) {
      return NextResponse.json(
        {
          error:
            "Email already exists",
        },
        {
          status: 400,
        }
      );
    }

    const phoneExists =
      await prisma.user.findUnique({
        where: {
          phone: body.phone,
        },
      });

    if (phoneExists) {
      return NextResponse.json(
        {
          error:
            "Phone number already exists",
        },
        {
          status: 400,
        }
      );
    }

    const phoneRegex =
      /^[6-9]\d{9}$/;

    if (
      !phoneRegex.test(
        body.phone
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Enter a valid 10-digit mobile number",
        },
        {
          status: 400,
        }
      );
    }

    const passwordHash =
      await bcrypt.hash(
        body.password,
        10
      );

    const user =
      await prisma.user.create({
        data: {
          firstName:
            body.firstName,

          lastName:
            body.lastName,

          email:
            body.email,

          phone:
            body.phone,

          passwordHash,

          role:
            body.role ||
            "CUSTOMER",

          status:
            body.role === "ADMIN"
              ? "APPROVED"
              : "PENDING",

          isActive: true,
        },
      });

    return NextResponse.json(
      user
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to create user",
      },
      {
        status: 500,
      }
    );
  }
}