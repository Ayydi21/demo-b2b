import { NextResponse } from "next/server";

import { prisma } from "@/src/lib/prisma";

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
          error:
            "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const {
      enquiryId,

      notes,

      grandTotal,
    } =
      await request.json();

    const existingQuotation =
        await prisma.quotation.findFirst({
            where: {
            enquiryId,
            },
        });

        if (existingQuotation) {
        return NextResponse.json(
            {
            error:
                "Quotation already exists for this enquiry",
            },
            {
            status: 400,
            }
        );
        }

    const quotation =
      await prisma.quotation.create({
        data: {
          enquiryId,

          notes,

          grandTotal,

          quotationNumber:
            `QT-${Date.now()}`,

          status: "DRAFT",
        },
      });

    return NextResponse.json({
      success: true,

      quotation,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to create quotation",
      },
      {
        status: 500,
      }
    );
  }
}