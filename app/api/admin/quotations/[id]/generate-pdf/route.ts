import { NextResponse } from "next/server";

import { prisma } from "@/src/lib/prisma";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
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

    const quotation =
      await prisma.quotation.findUnique({
        where: {
          id,
        },

        include: {
          enquiry: {
            include: {
              user: true,

              items: {
                include: {
                  product: true,
                },
              },
            },
          },
        },
      });

    if (!quotation) {
      return NextResponse.json(
        {
          error:
            "Quotation not found",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json({
      success: true,

      quotationNumber:
        quotation.quotationNumber,

      status:
        quotation.status,

      grandTotal:
        quotation.grandTotal,

      notes:
        quotation.notes,

      dealer: {
        name:
          `${quotation.enquiry.user.firstName} ${quotation.enquiry.user.lastName}`,

        company:
          quotation.enquiry.user.companyName,

        email:
          quotation.enquiry.user.email,

        phone:
          quotation.enquiry.user.phone,

        gstNumber:
          quotation.enquiry.user.gstNumber,
      },

      items:
        quotation.enquiry.items.map(
          (item) => ({
            product:
              item.product.name,

            quantity:
              item.quantity,

            grossWeight:
              item.product.grossWeight,

            netWeight:
              item.product.netWeight,

            tagNo:
              item.product.tagNo,

            designNo:
              item.product.designNo,

            metalType:
              item.product.metalType,

            purity:
              item.product.purity,
          })
        ),
    });
  } catch (error) {
    console.error(
      "GENERATE PDF ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to generate quotation PDF",
      },
      {
        status: 500,
      }
    );
  }
}