import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();

  const review = await prisma.review.create({
    data: {
      rating: body.rating,
      comment: body.comment,
      userId: body.userId,
      productId: body.productId,
    },
  });

  return NextResponse.json(review);
}