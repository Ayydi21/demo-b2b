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

    const { status } =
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
            "Invalid status",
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

        include: {
          enquiry: {
            include: {
              user: true,
            },
          },
        },
      });

    /**
     * Send email when quotation is SENT
     */
    if (
      status === "SENT"
    ) {
      transporter
        .sendMail({
          from:
            process.env.SMTP_USER,

          to:
            quotation.enquiry
              .user.email,

          subject:
            `Quotation ${quotation.quotationNumber} Ready`,

          html: `
            <div style="font-family:Arial,sans-serif">
              
              <h2>
                Your Quotation is Ready
              </h2>

              <p>
                Dear ${quotation.enquiry.user.firstName},
              </p>

              <p>
                Your quotation has been prepared.
              </p>

              <p>
                <strong>Quotation Number:</strong>
                ${quotation.quotationNumber}
              </p>

              <p>
                <strong>Quotation Amount:</strong>
                ₹${(
                  quotation.grandTotal ||
                  0
                ).toFixed(2)}
              </p>

              <p>
                Please login to your account to
                review the quotation.
              </p>

              <p>
                Thank you.
              </p>

            </div>
          `,
        })
        .then(() => {
          console.log(
            "QUOTATION EMAIL SENT"
          );
        })
        .catch((err) => {
          console.error(
            "QUOTATION EMAIL FAILED",
            err
          );
        });
    }

    return NextResponse.json({
      success: true,

      quotation,
    });
  } catch (error) {
    console.error(
      "QUOTATION STATUS UPDATE ERROR:",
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