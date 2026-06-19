import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const { amount, receiptImage, txLastFive } = await req.json();

  const deposit = await prisma.deposit.create({
    data: {
      userId,
      amount,
      receiptImage,
      txLastFive,
    },
  });

  return NextResponse.json(deposit);
}
