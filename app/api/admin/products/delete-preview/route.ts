import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";
import { parse } from "csv-parse/sync";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

type DeleteRow = {
  tagNo?: string;
  TAGNO?: string;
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
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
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
    }) as DeleteRow[];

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

    const validCsv =
      "tagNo" in firstRow ||
      "TAGNO" in firstRow;

    if (!validCsv) {
      return NextResponse.json(
        {
          error:
            "Invalid CSV format. Expected column: tagNo",
        },
        {
          status: 400,
        }
      );
    }

    let deleteCount = 0;
    let errorCount = 0;

    const preview: any[] = [];

    for (const row of rows) {
      const tagNo =
        row.tagNo ??
        row.TAGNO ??
        "";

      if (!tagNo) {
        errorCount++;

        preview.push({
          tagNo: "",
          action: "ERROR",
          reason:
            "Missing Tag No",
        });

        continue;
      }

      const product =
        await prisma.product.findFirst({
          where: {
            tagNo,
            isDeleted: false,
          },

          include: {
            category: true,
          },
        });

      if (!product) {
        errorCount++;

        preview.push({
          tagNo,
          productName:
            "Not Found",
          action: "ERROR",
          reason:
            "Product not found",
        });

        continue;
      }

      deleteCount++;

      preview.push({
        tagNo,

        productName:
          product.name,

        designNo:
          product.designNo,

        category:
          product.category?.name ??
          "-",

        price:
          product.price,

        stockQty:
          product.stockQty,

        action:
          "DELETE",
      });
    }

    return NextResponse.json({
      success: true,

      totalRows:
        rows.length,

      deleteCount,

      errorCount,

      preview,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to generate delete preview",
      },
      {
        status: 500,
      }
    );
  }
}
