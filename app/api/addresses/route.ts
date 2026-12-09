import { prisma } from "@/src/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const addresses =
    await prisma.address.findMany();

  return NextResponse.json(addresses);
}

export async function POST(
  req: Request
) {
  const body = await req.json();

  const address =
    await prisma.address.create({
      data: body,
    });

  return NextResponse.json(address);
}