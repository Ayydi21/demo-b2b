import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  try {
    const body = await req.json();

    const order = await prisma.order.update({
      where: {
        id: body.orderId,
      },

      data: {
        courierPartner:
          body.courierPartner,

        trackingNumber:
          body.trackingNumber,

        status: "SHIPPED",
      },
    });

    return NextResponse.json(order);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to update shipment",
      },
      {
        status: 500,
      }
    );
  }
}
