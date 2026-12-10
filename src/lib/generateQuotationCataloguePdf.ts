import fs from "fs";
import path from "path";

export async function generateQuotationCataloguePdf(
  quotation: any,
  user: any,
  items: any[],
  grandTotal: number,
  notes?: string
): Promise<Buffer> {
  const PDFDocument =
    (await import("pdfkit")).default;
  const doc = new PDFDocument({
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

  const buffers: Buffer[] = [];

  doc.on("data", (chunk) => {
    buffers.push(chunk);
  });

  const pdfPromise = new Promise<Buffer>(
    (resolve, reject) => {
      doc.on("end", () => {
        resolve(Buffer.concat(buffers));
      });

      doc.on("error", reject);
    }
  );

  // HEADER

  doc
    .rect(0, 0, 595, 110)
    .fill("#b8860b");

  doc
    .fillColor("white")
    .fontSize(24)
    .text(
      "Jewellery Quotation",
      40,
      35
    );

  doc
    .fontSize(14)
    .text(
      `${quotation.quotationNumber}`,
      40,
      72
    );

  doc.moveDown(5);

  // CUSTOMER

  doc.fillColor("black");

  doc
    .fontSize(12)
    .text(
      `Customer: ${user.firstName} ${user.lastName}`
    );

  if (user.companyName) {
    doc.text(
      `Company: ${user.companyName}`
    );
  }

  doc.text(
    `Email: ${user.email}`
  );

  doc.text(
    `Phone: ${user.phone}`
  );

  if (user.gstNumber) {
    doc.text(
      `GST: ${user.gstNumber}`
    );
  }

  doc.moveDown(2);

  // PRODUCTS

  for (const [
    index,
    item,
  ] of items.entries()) {
    const product =
      item.product || item;

    if (doc.y > 650) {
      doc.addPage();
    }

    const startY = doc.y;

    let imageLoaded = false;

    if (product.imageUrl) {
      try {
        const imagePath =
          path.join(
            process.cwd(),
            "public",
            product.imageUrl
          );

        const imageBuffer =
          fs.readFileSync(
            imagePath
          );

        doc.text(
          `Design No: ${product.designNo || "-"}`
        );

        doc.image(
          imageBuffer,
          40,
          startY +20,
          {
            fit: [
              120,
              120,
            ],
          }
        );

        imageLoaded = true;
      } catch {
        imageLoaded = false;
      }
    }

    if (!imageLoaded) {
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
        .fillColor("#999999")
        .text(
          "No Image",
          70,
          startY + 55
        );

      doc.fillColor(
        "black"
      );
    }

    doc
      .fillColor(
        "#b8860b"
      )
      .fontSize(16)
      .text(
        `${index + 1}. ${product.name}`,
        190,
        startY + 20
      );

    doc
      .fillColor("black")
      .fontSize(11);

    doc.text(
      `Tag No: ${product.tagNo || "-"}`
    );

    
    doc.text(
      `Gross Weight: ${product.grossWeight || 0} g`
    );

    doc.text(
      `Net Weight: ${product.netWeight || 0} g`
    );

    doc.text(
      `Stone Weight: ${product.totalStoneWeight || 0} g`
    );

    doc.text(
      `Stone Cost: ₹${(
        product.totalStoneMrp || 0
      ).toFixed(2)}`
    );

    doc.text(
      `Stone PCS: ${product.totalStonePcs || 0}`
    );

    doc.text(
      `Quantity: ${product.quantity || 1}`
    );

    if (product.description) {
      doc.moveDown(0.5);

      doc.text(
        `Description: ${product.description}`,
        {
          width: 320,
        }
      );
    }

    doc.roundedRect(
      30,
      startY - 10,
      520,
      160,
      8
    )
    .strokeColor("#dddddd")
    .stroke();

    doc.y =
      startY + 175;
  }

  // TOTAL

  doc.moveDown(2);

  const totalStoneCost =
    items.reduce(
      (sum, item) =>
        sum +
        Number(
          (
            item.product ||
            item
          ).totalStoneMrp || 0
        ),
      0
    );

  console.log(
    "TOTAL STONE COST:",
    totalStoneCost
  );

  doc
    .fontSize(16)
    .fillColor("#b8860b")
    .text(
      `Total Stone Cost: ₹${totalStoneCost.toFixed(
        2
      )}`
    );

  doc.moveDown(0.5);

  doc
    .fontSize(18)
    .fillColor("#b8860b")
    .text(
      `Fine Gold: ${grandTotal.toFixed(3)} g`,
    );

  // NOTES

  if (notes) {
    doc.moveDown();

    doc
      .fillColor("black")
      .fontSize(14)
      .text("Notes");

    doc
      .fontSize(12)
      .text(notes);
  }

  // FOOTER

  doc.moveDown(2);

  doc
    .fontSize(10)
    .fillColor("#666666")
    .text(
      "Generated from Jewellery B2B Portal",
      {
        align:
          "center",
      }
    );

  doc.end();

  return pdfPromise;
}