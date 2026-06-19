import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const { amount } = await req.json(); // Number of coal units to buy

  if (!amount || amount <= 0) return NextResponse.json({ error: "Invalid amount" }, { status: 400 });

  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet || wallet.zemenitCoin < amount) {
    return NextResponse.json({ error: "Insufficient coins" }, { status: 400 });
  }

  const [updatedWallet] = await prisma.$transaction([
    prisma.wallet.update({
      where: { userId },
      data: {
        zemenitCoin: { decrement: amount },
        coal: { increment: amount },
      },
    }),
    prisma.transaction.create({
      data: {
        userId,
        amount: -amount,
        type: "COAL_PURCHASE",
        description: `Purchased ${amount} coal units`,
      },
    }),
  ]);

  return NextResponse.json({ coalBought: amount, wallet: updatedWallet });
}
