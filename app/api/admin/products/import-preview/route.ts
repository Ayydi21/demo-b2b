import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";
import { parse } from "csv-parse/sync";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

type CsvProduct = {
  tagNo?: string;
  TAGNO?: string;

  designNo?: string;
  DESIGNNO?: string;

  name?: string;
  Name?: string;

  purity?: string;
  Purity?: string;

  grossWeight?: string;
  GrossWeight?: string;

  netWeight?: string;
  NetWeight?: string;

  metalType?: string;
  MetalType?: string;

  stockQty?: string;
  StockQty?: string;

  category?: string;
  Category?: string;

  description?: string;
  Description?: string;

  imageUrl?: string;
  ImageUrl?: string;
};

export async function POST(
  request: Request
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

    const formData =
      await request.formData();

    const file =
      formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        {
          error:
            "No file uploaded",
        },
        {
          status: 400,
        }
      );
    }

    const csvText =
      await file.text();

    const rows = parse(csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    }) as CsvProduct[];

    if (rows.length === 0) {
      return NextResponse.json(
        {
          error:
            "CSV file is empty",
        },
        {
          status: 400,
        }
      );
    }

    const firstRow = rows[0];

    const validProductCsv =
      ("tagNo" in firstRow ||
        "TAGNO" in firstRow) &&
      ("designNo" in firstRow ||
        "DESIGNNO" in firstRow) &&
      ("name" in firstRow ||
        "Name" in firstRow);

    if (!validProductCsv) {
      return NextResponse.json(
        {
          error:
            "Invalid CSV format. Expected columns: tagNo,designNo,name,purity,grossWeight,netWeight,metalType,stockQty,category,imageUrl,description",
        },
        {
          status: 400,
        }
      );
    }

    let createCount = 0;
    let updateCount = 0;
    let errorCount = 0;

    const preview: any[] = [];

    for (const row of rows) {
      const tagNo =
        row.tagNo ??
        row.TAGNO ??
        "";

      const designNo =
        row.designNo ??
        row.DESIGNNO ??
        "";

      const name =
        row.name ??
        row.Name ??
        "";

      const purity =
        row.purity ??
        row.Purity ??
        "";

      const grossWeight =
        row.grossWeight ??
        row.GrossWeight ??
        "0";

      const netWeight =
        row.netWeight ??
        row.NetWeight ??
        "0";

      const metalType =
        row.metalType ??
        row.MetalType ??
        "";

      const stockQty =
        row.stockQty ??
        row.StockQty ??
        "0";

      const category =
        row.category ??
        row.Category ??
        "";

      const description =
        row.description ??
        row.Description ??
        "";

      const imageUrl =
        row.imageUrl ??
        row.ImageUrl ??
        "";

      if (!tagNo) {
        errorCount++;

        preview.push({
          tagNo: "",
          name,
          action: "ERROR",
          reason:
            "Missing Tag Number",
        });

        continue;
      }

      if (!designNo) {
        errorCount++;

        preview.push({
          tagNo,
          name,
          action: "ERROR",
          reason:
            "Missing Design Number",
        });

        continue;
      }

      if (!name) {
        errorCount++;

        preview.push({
          tagNo,
          name: "",
          action: "ERROR",
          reason:
            "Missing Product Name",
        });

        continue;
      }

      if (
        stockQty &&
        isNaN(
          Number(stockQty)
        )
      ) {
        errorCount++;

        preview.push({
          tagNo,
          name,
          action: "ERROR",
          reason:
            "Invalid Stock Quantity",
        });

        continue;
      }

      const existingProduct =
        await prisma.product.findUnique({
          where: {
            tagNo,
          },
        });

      if (existingProduct) {
        updateCount++;

        preview.push({
          tagNo,

          designNo,

          name,

          action:
            "UPDATE",

          purity,

          grossWeight:
            Number(
              grossWeight
            ),

          netWeight:
            Number(
              netWeight
            ),

          metalType,

          currentStock:
            existingProduct.stockQty,

          newStock:
            Number(stockQty),

          category,

          description,

          imageUrl,
        });
      } else {
        createCount++;

        preview.push({
          tagNo,

          designNo,

          name,

          action:
            "CREATE",

          purity,

          grossWeight:
            Number(
              grossWeight
            ),

          netWeight:
            Number(
              netWeight
            ),

          metalType,

          newStock:
            Number(stockQty),

          category,

          description,

          imageUrl,
        });
      }
    }

    return NextResponse.json({
      success: true,

      totalRows:
        rows.length,

      createCount,

      updateCount,

      errorCount,

      preview,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to generate import preview",
      },
      {
        status: 500,
      }
    );
  }
}