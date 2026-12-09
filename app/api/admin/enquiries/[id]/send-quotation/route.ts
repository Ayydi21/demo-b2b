import { NextResponse } from "next/server";

import { prisma } from "@/src/lib/prisma";

import { transporter } from "@/src/lib/mail";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import { generateQuotationCataloguePdf } from "@/src/lib/generateQuotationCataloguePdf";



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

    const {
      grandTotal,
      notes,
    } =
      await request.json();

    const enquiry =
      await prisma.enquiry.findUnique({
        where: {
          id,
        },

        include: {
          user: true,

          items: {
            include: {
              product: true,
            },
          },
        },
      });

    if (!enquiry) {
      return NextResponse.json(
        {
          error:
            "Enquiry not found",
        },
        {
          status: 404,
        }
      );
    }

    const quotation =
      await prisma.quotation.create({
        data: {
          enquiryId:
            enquiry.id,

          quotationNumber:
            `QT-${Date.now()}`,

          grandTotal,

          notes,

          status: "SENT",
        },
      });

    const pdfBuffer =
      await generateQuotationCataloguePdf(
        quotation,
        enquiry.user,
        enquiry.items,
        grandTotal,
        notes
      );

    

    await transporter.sendMail({
      from:
        process.env.SMTP_USER,

      to:
        enquiry.user.email,

      subject:
        `Quotation ${quotation.quotationNumber}`,

      html: `
        <div style="font-family:Arial,sans-serif">
          <h2>
            Your quotation is ready
          </h2>

          <p>
            Dear ${enquiry.user.firstName},
          </p>

          <p>
            Please find the quotation attached.
          </p>

          <p>
            Quotation Number:
            <b>
              ${quotation.quotationNumber}
            </b>
          </p>

          <p>
            Amount:
            <b>
              ₹${Number(
                grandTotal
              ).toFixed(2)}
            </b>
          </p>

          <p>
            Login to review and
            accept/reject the quotation.
          </p>
        </div>
      `,

      attachments: [
        {
          filename:
            `${quotation.quotationNumber}.pdf`,

          content:
            pdfBuffer,
        },
      ],
    });

    await prisma.enquiry.update({
      where: {
        id:
          enquiry.id,
      },

      data: {
        status:
          "QUOTATION_SENT",
      },
    });

    return NextResponse.json({
      success: true,

      quotationId:
        quotation.id,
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