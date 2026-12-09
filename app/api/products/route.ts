import { prisma } from "@/src/lib/prisma";

export async function GET() {
  const products =
    await prisma.product.findMany({
      include: {
        category: true,
      },

      orderBy: {
        createdAt: "desc",
      },

      where: {
        isDeleted: false,
      },
    });

  return Response.json(products);
}

export async function POST(
  request: Request
) {
  try {
    const body =
      await request.json();

    const existingProduct =
      await prisma.product.findUnique({
        where: {
          tagNo: body.tagNo,
        },
      });

    if (existingProduct) {
      return Response.json(
        {
          error:
            "Tag No already exists",
        },
        {
          status: 400,
        }
      );
    }

    const product =
      await prisma.product.create({
        data: {
          tagNo:
            body.tagNo,

          designNo:
            body.designNo,

          name:
            body.name,

          description:
            body.description,

          imageUrl:
            body.imageUrl,

          categoryId:
            body.categoryId,

          grossWeight:
            Number(
              body.grossWeight || 0
            ),

          netWeight:
            Number(
              body.netWeight || 0
            ),

          metalType:
            body.metalType ||
            "Gold",

          purity:
            body.purity ||
            "22KT",

          makingCharge:
            Number(
              body.makingCharge || 0
            ),

          wastagePercent:
            Number(
              body.wastagePercent || 0
            ),

          price:
            Number(
              body.price || 0
            ),

          stockQty:
            Number(
              body.stockQty || 0
            ),
        },
      });

    return Response.json(
      product
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        error:
          "Failed to create product",
      },
      {
        status: 500,
      }
    );
  }
}