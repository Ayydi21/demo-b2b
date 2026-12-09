import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.wishlist.delete({
    where: {
      id,
    },
  });

  return NextResponse.json({
    success: true,
  });
}