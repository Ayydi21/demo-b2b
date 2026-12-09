import fs from "fs";
import path from "path";

export async function generateEnquiryCataloguePdf(
  enquiry: any,
  user: any,
  items: any[]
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

  doc.on("data", (chunk: Buffer) => {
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
      "Jewellery Enquiry Catalogue",
      40,
      35
    );

  doc
    .fontSize(14)
    .text(
      `Enquiry #${enquiry.id.slice(0, 8)}`,
      40,
      72
    );

  doc.moveDown(5);

  // DEALER DETAILS

  doc.fillColor("black");

  doc
    .fontSize(12)
    .text(
      `Customer: ${user.firstName} ${user.lastName}`
    );

  doc.text(
    `Email: ${user.email}`
  );

  doc.text(
    `Phone: ${user.phone}`
  );

  if (user.alternatePhone) {
    doc.text(
      `Alternative Phone: ${user.alternatePhone}`
    );
  }

  if (user.companyName) {
    doc.text(
      `Company: ${user.companyName}`
    );
  }

  if (user.gstNumber) {
    doc.text(
      `GST: ${user.gstNumber}`
    );
  }

  doc.moveDown(3);

  // PRODUCTS

  for (const [
    index,
    item,
  ] of items.entries()) {
    if (doc.y > 650) {
      doc.addPage();
    }

    const startY = doc.y;

    

    const imageY = startY + 10;
    const contentY = startY + 10;

    const product =
      item.product || item;

  let imageAdded = false;

  if (product.imageUrl) {
    try {
      const imagePath = path.join(
        process.cwd(),
        "public",
        product.imageUrl
      );

      console.log(
        "IMAGE PATH:",
        imagePath
      );

      console.log(
        "FILE EXISTS:",
        fs.existsSync(
          imagePath
        )
      );

      if (
        fs.existsSync(
          imagePath
        )
      ) {
        doc.image(
          imagePath,
          40,
          imageY,
          {
            width: 120,
            height: 120,
            fit: [
              120,
              120,
            ],
          }
        );

        imageAdded = true;
      }
    } catch (error: any) {
      console.error(
        "PDF IMAGE ERROR:",
        product.imageUrl,
        error?.message
      );

      imageAdded = false;
    }
  }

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
        .fillColor("#999999")
        .text(
          "No Image",
          75,
          startY + 55
        );

      doc.fillColor(
        "black"
      );
    }

    doc
      .fontSize(16)
      .fillColor("#b8860b")
      .text(
        `${index + 1}. ${product.name}`,
        190,
        imageY
      );

    doc
      .fillColor("black")
      .fontSize(10);

    
    doc.text(
      `Tag No: ${product.tagNo || "-"}`
    );

    doc.text(
      `Design No: ${product.designNo || "-"}`
    );

    doc.text(
      `Purity: ${product.purity || "-"}  |  ${product.metalType || "-"}`
    );

    doc.text(
      `Gross: ${product.grossWeight || 0} g  |  Net: ${product.netWeight || 0} g`
    );

    doc.text(
      `Stone: ${product.totalStoneWeight || 0} g  |  PCS: ${product.totalStonePcs || 0}`
    );

    doc.text(
      `Qty: ${item.quantity || 1}`
    );


    doc
      .roundedRect(
        30,
        startY,
        520,
        170,
        8
      )
      .strokeColor("#dddddd")
      .stroke();

    doc.y =
      startY + 185;
  }

  // NOTES

  if (enquiry.notes) {
    doc.addPage();

    doc
      .fillColor("black")
      .fontSize(18)
      .text(
        "Additional Notes"
      );

    doc.moveDown();

    doc
      .fontSize(12)
      .text(
        enquiry.notes
      );
  }

  doc.moveDown();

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