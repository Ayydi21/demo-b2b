import { NextResponse } from "next/server";

import { prisma } from "@/src/lib/prisma";

import { transporter } from "@/src/lib/mail";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(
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
        { error: "Unauthorized" },
        { status: 401 }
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

    if (
      quotation.status ===
      "SENT"
    ) {
      return NextResponse.json(
        {
          error:
            "Quotation already sent",
        },
        {
          status: 400,
        }
      );
    }

    await transporter.sendMail({
      from:
        process.env.SMTP_USER,

      to:
        quotation.enquiry.user.email,

      subject:
        `Quotation ${quotation.quotationNumber} Ready`,

      html: `
            <div style="font-family:Arial,sans-serif">

            <h2>
                Your Quotation Is Ready
            </h2>

            <p>
                Dear ${quotation.enquiry.user.firstName},
            </p>

            <p>
                Your quotation has been prepared.
            </p>

            <hr />

            <p>
                <strong>Quotation Number:</strong>
                ${quotation.quotationNumber}
            </p>

            <p>
                <strong>Total Amount:</strong>
                ₹${(
                quotation.grandTotal ||
                0
                ).toFixed(2)}
            </p>

            <p>
                <strong>Status:</strong>
                SENT
            </p>

            <hr />

            <p>
                Please login to your dealer account
                to review and respond to this quotation.
            </p>

            <p>
                Regards,<br/>
                D&A Admin
            </p>

            </div>
        `,
    });

    const updatedQuotation =
      await prisma.quotation.update({
        where: {
          id,
        },

        data: {
          status: "SENT",
        },
      });

    return NextResponse.json({
      success: true,

      quotation:
        updatedQuotation,
    });
  } catch (error) {
    console.error(
      "SEND QUOTATION ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to send quotation",
      },
      {
        status: 500,
      }
    );
  }
}