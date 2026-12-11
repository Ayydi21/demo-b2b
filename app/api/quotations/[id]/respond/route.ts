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

    const { id } =
      await params;

    const { action } =
      await request.json();

    if (
      action !== "ACCEPTED" &&
      action !== "REJECTED"
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid action",
        },
        {
          status: 400,
        }
      );
    }

    const quotation =
      await prisma.quotation.findFirst({
        where: {
          id,

          enquiry: {
            userId:
              (session.user as any)
                .id,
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

    if (
      quotation.status !==
      "SENT"
    ) {
      return NextResponse.json(
        {
          error:
            "Only SENT quotations can be responded to",
        },
        {
          status: 400,
        }
      );
    }

    const updatedQuotation =
      await prisma.quotation.update({
        where: {
          id,
        },

        data: {
          status: action,
        },
      });

    if (action === "ACCEPTED") {
      console.log(
        "Updating enquiry:",
        quotation.enquiryId
      );

      const updatedEnquiry =
        await prisma.enquiry.update({
          where: {
            id: quotation.enquiryId,
          },

          data: {
            status:
              "ORDER_CONFIRMED",
          },
        });
        
      const enquiry =
        await prisma.enquiry.findUnique({
          where: {
            id: quotation.enquiryId,
          },

          include: {
            user: true,

            items: true,
          },
        });

      if (enquiry) {
        await prisma.order.create({
          data: {
            userId:
              enquiry.userId,

            total:
              quotation.grandTotal || 0,

            status:
              "PENDING",
          },
        });
      }


      console.log(
        "Enquiry status:",
        updatedEnquiry.status
      );
    }

    if (action === "REJECTED") {
      const enquiry =
        await prisma.enquiry.update({
          where: {
            id: quotation.enquiryId,
          },

          data: {
            status: "CLOSED",
          },
        });

      console.log(
        "ENQUIRY UPDATED:",
        enquiry.id,
        enquiry.status
      );
    }

    return NextResponse.json({
      success: true,

      quotation:
        updatedQuotation,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to respond to quotation",
      },
      {
        status: 500,
      }
    );
  }
}