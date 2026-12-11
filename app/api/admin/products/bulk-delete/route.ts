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

    let deletedCount = 0;
    let failedCount = 0;

    const reportRows: {
      tagNo: string;
      status: string;
      message: string;
    }[] = [];

    for (const row of rows) {
      const tagNo =
        row.tagNo ??
        row.TAGNO ??
        "";

      try {
        if (!tagNo) {
          failedCount++;

          reportRows.push({
            tagNo: "",
            status: "FAILED",
            message:
              "Missing Tag No",
          });

          continue;
        }

        const product =
          await prisma.product.findUnique(
            {
              where: {
                tagNo,
              },
            }
          );

        if (!product) {
          failedCount++;

          reportRows.push({
            tagNo,
            status: "FAILED",
            message:
              "Product not found",
          });

          continue;
        }

        await prisma.product.update({
          where: {
            tagNo,
          },
          data: {
            isDeleted: true,
          },
        });

        deletedCount++;

        reportRows.push({
          tagNo,
          status: "DELETED",
          message:
            "Product deleted successfully",
        });
      } catch (error: any) {
        failedCount++;

        reportRows.push({
          tagNo,
          status: "FAILED",
          message:
            error?.message
              ?.replace(/\n/g, " ")
              ?.substring(
                0,
                300
              ) ||
            "Unknown Error",
        });
      }
    }

    const reportCsv = [
      "tagNo,status,message",

      ...reportRows.map(
        (row) =>
          `"${row.tagNo}","${row.status}","${row.message}"`
      ),
    ].join("\n");

    const failedCsv = [
      "tagNo,message",

      ...reportRows
        .filter(
          (row) =>
            row.status ===
            "FAILED"
        )
        .map(
          (row) =>
            `"${row.tagNo}","${row.message}"`
        ),
    ].join("\n");

    return NextResponse.json({
      success: true,

      totalRows:
        rows.length,

      deleted:
        deletedCount,

      failed:
        failedCount,

      reportCsv,

      failedCsv,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Bulk delete failed",
      },
      {
        status: 500,
      }
    );
  }
}