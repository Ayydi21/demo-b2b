import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/authOptions";

export async function POST(req: Request) {
  try {
    const session =
      await getServerSession(authOptions);

    if (!(session?.user as any)?.id) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const body = await req.json();

    if (!body.items?.length) {
      return NextResponse.json(
        {
          error: "Cart is empty",
        },
        {
          status: 400,
        }
      );
    }

    for (const item of body.items) {
      const product =
        await prisma.product.findUnique({
          where: {
            id: item.productId,
          },
        });

      if (!product) {
        return NextResponse.json(
          {
            error: "Product not found",
          },
          {
            status: 404,
          }
        );
      }

      if (
        product.stockQty <
        item.quantity
      ) {
        return NextResponse.json(
          {
            error: `${product.name} is out of stock`,
          },
          {
            status: 400,
          }
        );
      }
    }

    const shippingAddress =
      body.shippingAddress;

    if (!shippingAddress) {
      return NextResponse.json(
        {
          error:
            "Shipping address is required",
        },
        {
          status: 400,
        }
      );
    }
    

    const order =
      await prisma.order.create({
        data: {
          userId:
            (session!.user as any).id,

          total: body.total,

          shippingName:
            shippingAddress?.fullName,

          shippingPhone:
            shippingAddress?.phone,

          shippingAddress1:
            shippingAddress?.addressLine1,

          shippingAddress2:
            shippingAddress?.addressLine2,

          shippingCity:
            shippingAddress?.city,

          shippingState:
            shippingAddress?.state,

          shippingPostalCode:
            shippingAddress?.postalCode,

          shippingCountry:
            shippingAddress?.country,

          items: {
            create:
              body.items.map(
                (item: any) => ({
                  productId:
                    item.productId,

                  quantity:
                    item.quantity,

                  price:
                    item.price,
                })
              ),
          },
        },

        include: {
          items: true,
          user: true,
        },
      });

    for (const item of body.items) {
      await prisma.product.update({
        where: {
          id: item.productId,
        },

        data: {
          stockQty: {
            decrement:
              item.quantity,
          },
        },
      });
    }

    return NextResponse.json(
      order
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to create order",
      },
      {
        status: 500,
      }
    );
  }
}

export async function GET() {
  try {
    const session =
      await getServerSession(
        authOptions
      );

    const userId =
      (session?.user as any)?.id;

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const orders =
      await prisma.order.findMany({
        where: {
          userId,
        },

        orderBy: {
          createdAt: "desc",
        },

        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

    return NextResponse.json(
      orders
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          "Failed to fetch orders",
      },
      {
        status: 500,
      }
    );
  }
}