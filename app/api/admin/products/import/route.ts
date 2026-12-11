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
    columns: false,
    skip_empty_lines: false,
    trim: true,
    relax_column_count: true,
  });

  const products =
    parseJewelleryCsv(rows);

    if (products.length === 0) {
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

  


    let createdCount = 0;
    let updatedCount = 0;
   

    for (const product of products) {

      let category =
        await prisma.category.findFirst({
          where: {
            name:
              product.categoryName,
          },
        });

      if (!category) {
        category =
          await prisma.category.create({
            data: {
              name:
                product.categoryName,
            },
          });
      }

      const existing =
        await prisma.product.findFirst({
          where: {
            tagNo:
              product.tagNo,
          },
        });


      let savedProduct: any;

      if (existing) {

        savedProduct =
          await prisma.product.update({
            where: {
              tagNo:
                product.tagNo,
            },

            data: {
              isDeleted: false,

              designNo:
                product.designNo,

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

              imageUrl:
                product.imageUrl
                  ? product.imageUrl
                  : existing.imageUrl,

              totalStonePcs:
                product.totalStonePcs,

              totalStoneWeight:
                product.totalStoneWeight,

              totalStoneMrp:
                product.totalStoneMrp,

              categoryId:
                category.id,

              updatedAt:
                new Date(),
            },
          });


        updatedCount++;

      } else {


        savedProduct =
          await prisma.product.create({
            data: {
              tagNo:
                product.tagNo,

              designNo:
                product.designNo,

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

              imageUrl:
                product.imageUrl || "",

              totalStonePcs:
                product.totalStonePcs,

              totalStoneWeight:
                product.totalStoneWeight,

              totalStoneMrp:
                product.totalStoneMrp,

              categoryId:
                category.id,
            },
          });

        createdCount++;
      }

      await prisma.productStone.deleteMany({
        where: {
          productId:
            savedProduct.id,
        },
      });

      for (const stone of product.stones) {

        await prisma.productStone.create({
          data: {
            productId:
              savedProduct.id,

            lineNumber:
              stone.lineNumber,

            stoneCode:
              stone.stoneCode,

            stoneSize:
              stone.stoneSize,

            pcs:
              stone.pcs,

            stoneWeight:
              stone.stoneWeight,

            stoneCost:
              stone.stoneCost,

            stoneMrp:
              stone.stoneMrp,
          },
        });

      }

    }

    return NextResponse.json({
      success: true,

      totalProducts:
        products.length,

      created:
        createdCount,

      updated:
        updatedCount,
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