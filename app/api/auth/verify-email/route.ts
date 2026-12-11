import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  request: Request
) {
  try {
    const {
      email,
      otp,
    } = await request.json();

    const user =
      await prisma.user.findUnique({
        where: {
          email,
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

    if (
      user.emailVerified
    ) {
      return NextResponse.json(
        {
          success: true,
          message:
            "Email already verified",
        }
      );
    }

    if (
      !user.emailOtp
    ) {
      return NextResponse.json(
        {
          error:
            "OTP not found",
        },
        {
          status: 400,
        }
      );
    }

    if (
      user.emailOtp !== otp
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid OTP",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !user.emailOtpExpiry ||
      new Date() >
        user.emailOtpExpiry
    ) {
      return NextResponse.json(
        {
          error:
            "OTP has expired",
        },
        {
          status: 400,
        }
      );
    }

    await prisma.user.update({
      where: {
        id: user.id,
      },

      data: {
        emailVerified: true,

        emailOtp: null,

        emailOtpExpiry:
          null,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Email verified successfully ✅",
    });
    
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Verification failed",
      },
      {
        status: 500,
      }
    );
  }
}