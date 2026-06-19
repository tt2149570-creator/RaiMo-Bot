import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const { amount } = await req.json();

  if (!amount || amount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });

  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet || wallet.zemenitOre < amount || wallet.coal < amount) {
    return NextResponse.json({ error: "Insufficient ore or coal" }, { status: 400 });
  }

  const coinsProduced = amount * 4;

  const [updatedWallet] = await prisma.$transaction([
    prisma.wallet.update({
      where: { userId },
      data: {
        zemenitOre: { decrement: amount },
        coal: { decrement: amount },
        zemenitCoin: { increment: coinsProduced },
      },
    }),
    prisma.furnaceHistory.create({
      data: {
        userId,
        oreUsed: amount,
        coalUsed: amount,
        coinsProduced,
      },
    }),
    prisma.transaction.create({
      data: {
        userId,
        amount: coinsProduced,
        type: "FURNACE",
        description: `Smelted ${amount} ores into ${coinsProduced} coins`,
      },
    }),
  ]);

  return NextResponse.json({ coinsProduced, wallet: updatedWallet });
}
