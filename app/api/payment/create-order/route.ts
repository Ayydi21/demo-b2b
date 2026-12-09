import { NextResponse } from "next/server";

import { razorpay } from "@/src/lib/razorpay";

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

    if (
      (session?.user as any)?.role ===
      "ADMIN"
    ) {
      return NextResponse.json(
        {
          error:
            "Admins cannot place orders",
        },
        {
          status: 403,
        }
      );
    }

    const body =
      await req.json();

    const order =
      await razorpay.orders.create({
        amount: Math.round(
          body.amount * 100
        ),

        currency: "INR",

        receipt:
          `receipt_${Date.now()}`,
      });

    return NextResponse.json(
      order
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to create payment order",
      },
      {
        status: 500,
      }
    );
  }
}