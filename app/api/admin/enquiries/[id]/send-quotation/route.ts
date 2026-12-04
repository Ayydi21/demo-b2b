import { NextResponse } from "next/server";

import { prisma } from "@/src/lib/prisma";

import { transporter } from "@/src/lib/mail";

import { getServerSession } from "next-auth";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

import PDFDocument from "pdfkit";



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

    const doc =
      new PDFDocument({
        margin: 50,
      });

    const buffers: Buffer[] =
      [];

    doc.on(
        "data",
        (chunk: Buffer) =>
            buffers.push(chunk)
    );

    const pdfPromise =
      new Promise<Buffer>(
        (resolve) => {
          doc.on(
            "end",
            () =>
              resolve(
                Buffer.concat(
                  buffers
                )
              )
          );
        }
      );

    doc
      .fontSize(24)
      .text(
        "QUOTATION",
        {
          align: "center",
        }
      );

    doc.moveDown();

    doc.text(
      `Quotation Number: ${quotation.quotationNumber}`
    );

    doc.text(
      `Date: ${new Date().toLocaleDateString()}`
    );

    doc.moveDown();

    doc.text(
      `Dealer: ${enquiry.user.firstName} ${enquiry.user.lastName}`
    );

    doc.text(
      `Email: ${enquiry.user.email}`
    );

    doc.text(
      `Phone: ${enquiry.user.phone}`
    );

    doc.moveDown();

    doc.text(
      "Products"
    );

    doc.moveDown();

    enquiry.items.forEach(
      (item) => {
        doc.text(
          `${item.product.name} | Qty: ${item.quantity}`
        );
      }
    );

    doc.moveDown();

    doc.text(
      `Grand Total: ₹${Number(
        grandTotal
      ).toFixed(2)}`
    );

    if (notes) {
      doc.moveDown();

      doc.text(
        `Notes: ${notes}`
      );
    }

    doc.end();

    const pdfBuffer =
      await pdfPromise;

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