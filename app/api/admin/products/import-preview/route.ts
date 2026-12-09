import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";
import { parse } from "csv-parse/sync";

import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";
import { parseJewelleryCsv } from "@/src/lib/jewelleryCsvParser";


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
      columns: false,
      skip_empty_lines: false,
      trim: true,
      relax_column_count: true,
    });

    const products =
      parseJewelleryCsv(rows);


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

    if (
      products.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "No valid products found",
        },
        {
          status: 400,
        }
      );
    }

    const preview =
      products.map((product) => ({
        tagNo:
          product.tagNo,

        designNo:
          product.designNo,

        category:
          product.categoryName,

        name:
          product.name,

        metalType:
          product.metalType,

        purity:
          product.purity,

        grossWeight:
          product.grossWeight,

        netWeight:
          product.netWeight,

        totalStonePcs:
          product.totalStonePcs,

        totalStoneWeight:
          product.totalStoneWeight,

        totalStoneMrp:
          product.totalStoneMrp,

        stoneLines:
          product.stones.length,

        imageUrl:
          product.imageUrl,
      }));

    return NextResponse.json({
      success: true,

      totalRows:
        products.length,

      createCount:
        products.length,

      updateCount: 0,

      errorCount: 0,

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