import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import path from "path";

import axios from "axios";

import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import { prisma } from "@/src/lib/prisma";

export async function GET() {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          email: session.user.email,
        },
      });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const wishlist =
      await prisma.wishlist.findMany({
        where: {
          userId: user.id,
        },

        include: {
          product: true,
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    if (wishlist.length === 0) {
      return NextResponse.json(
        {
          error:
            "Wishlist is empty",
        },
        {
          status: 400,
        }
      );
    }

    const PDFDocument =
    (await import("pdfkit")).default;

    const doc =
      new PDFDocument({
        size: "A4",
        margin: 40,
        autoFirstPage: false,
      });
    doc.addPage();

    const fontPath = path.join(
      process.cwd(),
      "public",
      "fonts",
      "NotoSans-Regular.ttf"
    );

    doc.registerFont(
      "NotoSans",
      fontPath
    );

    doc.font("NotoSans");


    const buffers: Buffer[] =
      [];

    doc.on("data", (chunk) =>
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

    /*
     * COVER HEADER
     */

    doc
      .rect(0, 0, 595, 110)
      .fill("#b8860b");

    doc
      .fillColor("white")
      .fontSize(28)
      .text(
        "GRT Jewelers",
        40,
        35
      );

    doc
      .fontSize(16)
      .text(
        "Wishlist Catalogue",
        40,
        70
      );

    doc.moveDown(5);

    doc
      .fillColor("black")
      .fontSize(11);

    doc.text(
      `Customer: ${user.firstName} ${user.lastName}`
    );

    if (
      user.companyName
    ) {
      doc.text(
        `Company: ${user.companyName}`
      );
    }

    doc.text(
      `Phone: ${user.phone}`
    );

    doc.text(
      `Generated: ${new Date().toLocaleString()}`
    );

    doc.moveDown(2);

    for (const [
      index,
      item,
    ] of wishlist.entries()) {
      const product =
        item.product;

      if (doc.y > 650) {
        doc.addPage();
      }

      const startY =
        doc.y;

      /*
       * PRODUCT IMAGE
       */

      let imageAdded =
        false;

      if (product.imageUrl) {
        let imageUrl =
          product.imageUrl;

        console.log(
          "Original imageUrl:",
          imageUrl
        );

        if (
          imageUrl.startsWith("/")
        ) {
          imageUrl =
            `${process.env.NEXTAUTH_URL}${imageUrl}`;
        }

        console.log(
          "Final imageUrl:",
          imageUrl
        );

        try {
          const response =
            await axios.get(
              imageUrl,
              {
                responseType:
                  "arraybuffer",
              }
            );

          const imageBuffer =
            Buffer.from(
              response.data
            );

          doc.image(
            imageBuffer,
            40,
            startY,
            {
              width: 120,
              height: 120,
              fit: [
                120,
                120,
              ],
            }
          );

          imageAdded =
            true;
        } catch (error: any) {
          console.error(
            "Image load failed:",
            product.name,
            imageUrl,
            error?.message
          );
        }
      }

      /*
       * IMAGE PLACEHOLDER
       */

      if (!imageAdded) {
        doc
          .rect(
            40,
            startY,
            120,
            120
          )
          .stroke();

        doc
          .fontSize(10)
          .fillColor(
            "#999999"
          )
          .text(
            "No Image",
            70,
            startY + 55
          );
      }

      /*
       * PRODUCT DETAILS
       */

      doc
        .fillColor(
          "#b8860b"
        )
        .fontSize(16)
        .text(
          `${index + 1}. ${product.name}`,
          190,
          startY
        );

      doc
        .fillColor(
          "black"
        )
        .fontSize(11);

      doc.text(
        `Tag No: ${product.tagNo}`,
        190
      );

      doc.text(
        `Design No: ${product.designNo}`,
        190
      );

      doc.text(
        `Purity: ${
          product.purity ??
          "-"
        }`,
        190
      );

      doc.text(
        `Metal Type: ${
          product.metalType ??
          "-"
        }`,
        190
      );

      doc.text(
        `Gross Weight: ${product.grossWeight} g`,
        190
      );

      doc.text(
        `Net Weight: ${product.netWeight} g`,
        190
      );

      doc.text(
        `Stock Qty: ${product.stockQty}`,
        190
      );

      if (
        product.description
      ) {
        doc.moveDown(
          0.5
        );

        doc.text(
          `Description: ${product.description}`,
          190,
          doc.y,
          {
            width: 320,
          }
        );
      }

      /*
       * CARD BORDER
       */

      doc
        .lineWidth(1)
        .strokeColor(
          "#dddddd"
        )
        .roundedRect(
          30,
          startY - 10,
          520,
          140,
          8
        )
        .stroke();

      doc.y =
        startY + 155;
    }

    /*
     * FOOTER
     */

    doc.moveDown();

    doc
      .fontSize(10)
      .fillColor(
        "#666666"
      )
      .text(
        "Generated from RAJKOS Jewels LLP B2B Portal",
        {
          align:
            "center",
        }
      );

    doc.end();

    const pdfBuffer =
      await pdfPromise;

    return new Response(
      Uint8Array.from(
        pdfBuffer
      ),
      {
        headers: {
          "Content-Type":
            "application/pdf",

          "Content-Disposition":
            'attachment; filename="Wishlist-Catalogue.pdf"',
        },
      }
    );
  } catch (error) {
    console.error(
      "PDF ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Failed to generate PDF",
      },
      {
        status: 500,
      }
    );
  }
}