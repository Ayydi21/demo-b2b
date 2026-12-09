import path from "path";
export async function generateEnquiryPdf(
  enquiry: any,
  user: any,
  items: any[]
) {
  const PDFDocument =
    (await import("pdfkit")).default;
  return new Promise<Buffer>(
    (resolve, reject) => {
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

      const chunks: Buffer[] = [];
      

      doc.on("data", (chunk) =>
        chunks.push(chunk)
      );

      doc.on("end", () =>
        resolve(
          Buffer.concat(chunks)
        )
      );

      doc.on("error", reject);

      doc.fontSize(20)
        .text(
          "Jewellery Enquiry"
        );

      doc.moveDown();

      doc.fontSize(12)
        .text(
          `Enquiry ID: ${enquiry.id}`
        );

      doc.moveDown();

      doc.fontSize(16)
        .text(
          "Dealer Information"
        );

      doc.moveDown(0.5);

      doc.fontSize(12)
        .text(
          `Name: ${user.firstName} ${user.lastName}`
        );

      doc.text(
        `Email: ${user.email}`
      );

      doc.text(
        `Phone: ${user.phone}`
      );

      if (
        user.alternatePhone
      ) {
        doc.text(
          `Alternative Phone: ${user.alternatePhone}`
        );
      }

      doc.text(
        `Company: ${user.companyName || "-"}`
      );

      doc.text(
        `GST: ${user.gstNumber || "-"}`
      );

      doc.moveDown();

      doc.fontSize(16)
        .text(
          "Products Requested"
        );

      doc.moveDown();

      items.forEach(
        (
          item: any,
          index: number
        ) => {
          doc
            .fontSize(12)
            .text(
              `${index + 1}. ${item.name}`
            );

          doc.text(
            `Quantity: ${item.quantity}`
          );

          doc.text(
            `Tag No: ${item.tagNo || "-"}`
          );

          doc.moveDown(
            0.5
          );
        }
      );

      doc.moveDown();

      doc.fontSize(16)
        .text(
          "Notes"
        );

      doc.moveDown(
        0.5
      );

      doc.fontSize(12)
        .text(
          enquiry.notes ||
            "No notes"
        );

      doc.end();
    }
  );
}