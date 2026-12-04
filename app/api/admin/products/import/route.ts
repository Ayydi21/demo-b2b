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

    let createdCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;

    const reportRows: {
      tagNo: string;
      name: string;
      status: string;
      message: string;
    }[] = [];

    for (const row of rows) {
      const tagNo =
        row.tagNo ??
        row.TAGNO ??
        "";

      const designNo =
        row.designNo ??
        row.DESIGNNO ??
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

      const name =
        row.name ??
        row.Name ??
        "";

     

      const stockQty =
        row.stockQty ??
        row.StockQty ??
        "0";

      const categoryName =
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

      try {
        if (!tagNo) {
          skippedCount++;

          reportRows.push({
            tagNo: "",
            name,
            status: "FAILED",
            message:
              "Missing Tag Number",
          });

          continue;
        }

        if (!name) {
          skippedCount++;

          reportRows.push({
            tagNo: "",
            name: "",
            status: "FAILED",
            message:
              "Missing Product Name",
          });

          continue;
        }


        if (
          isNaN(
            Number(stockQty)
          )
        ) {
          skippedCount++;

          reportRows.push({
            tagNo: "",
            name: "",
            status: "FAILED",
            message:
              "StockQty must be a valid number",
          });

          continue;
        }

        let categoryId:
          | string
          | null = null;

        if (categoryName) {
          let category =
            await prisma.category.findFirst(
              {
                where: {
                  name:
                    categoryName,
                },
              }
            );

          if (!category) {
            category =
              await prisma.category.create(
                {
                  data: {
                    name:
                      categoryName,
                  },
                }
              );
          }

          categoryId =
            category.id;
        }

        const existingProduct =
          await prisma.product.findUnique(
            {
              where: {
                tagNo,
              },
            }
          );

        if (
          existingProduct
        ) {
          await prisma.product.update({
            where: {
              tagNo,
            },
            data: {
              designNo,

              name,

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

              description,

              imageUrl,

              stockQty:
                Number(
                  stockQty
                ),

              categoryId,
            },
          });

          updatedCount++;

          reportRows.push({
            tagNo: "",
            name: "",
            status:
              "UPDATED",
            message:
              "Product updated successfully",
          });
        } else {
          await prisma.product.create({
            data: {
              tagNo,

              designNo,

              name,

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

              description,

              imageUrl,

              stockQty:
                Number(
                  stockQty
                ),

              categoryId,
            },
          });

          createdCount++;

          reportRows.push({
            tagNo,
            name,
            status:
              "CREATED",
            message:
              "Product created successfully",
          });
        }
      } catch (
        error: any
      ) {
        skippedCount++;

        reportRows.push({
          tagNo: "",
          name: "",
          status: "FAILED",
          message:
            error?.message
              ?.replace(
                /\n/g,
                " "
              )
              ?.substring(
                0,
                300
              ) ||
            "Unknown Error",
        });
      }
    }

    const reportCsv = [
      "tagNo,name,status,message",

      ...reportRows.map(
        (row) =>
          `"${row.tagNo}","${row.name}","${row.status}","${row.message}"`
      ),
    ].join("\n");

    const failedCsv = [
      "tagNo,name,message",

      ...reportRows
        .filter(
          (row) =>
            row.status ===
            "FAILED"
        )
        .map(
          (row) =>
            `"${row.tagNo}","${row.name}","${row.message}"`
        ),
    ].join("\n");

    return NextResponse.json({
      success: true,

      totalRows:
        rows.length,

      created:
        createdCount,

      updated:
        updatedCount,

      skipped:
        skippedCount,

      reportCsv,

      failedCsv,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to import products",
      },
      {
        status: 500,
      }
    );
  }
}