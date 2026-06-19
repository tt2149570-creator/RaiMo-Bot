import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const { amount, method, address } = await req.json();

  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet || wallet.zemenitCoin < amount) {
    return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
  }

  const [withdrawal] = await prisma.$transaction([
    prisma.withdrawal.create({
      data: {
        userId,
        amount,
        method,
        address,
      },
    }),
    prisma.wallet.update({
      where: { userId },
      data: { zemenitCoin: { decrement: amount } },
    }),
  ]);

  return NextResponse.json(withdrawal);
}
