import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { withdrawalId, status } = await req.json();

  const withdrawal = await prisma.withdrawal.findUnique({
    where: { id: withdrawalId },
  });

  if (!withdrawal || withdrawal.status !== "PENDING") {
    return NextResponse.json({ error: "Invalid withdrawal" }, { status: 400 });
  }

  if (status === "APPROVED") {
    await prisma.$transaction([
      prisma.withdrawal.update({
        where: { id: withdrawalId },
        data: { status: "APPROVED" },
      }),
      prisma.transaction.create({
        data: {
          userId: withdrawal.userId,
          amount: -withdrawal.amount,
          type: "WITHDRAWAL",
          description: "Withdrawal approved by Admin",
        },
      }),
      prisma.notification.create({
        data: {
          userId: withdrawal.userId,
          message: `Your withdrawal of ${withdrawal.amount} coins has been approved!`,
        },
      }),
    ]);
  } else {
    await prisma.$transaction([
      prisma.withdrawal.update({
        where: { id: withdrawalId },
        data: { status: "REJECTED" },
      }),
      prisma.wallet.update({
        where: { userId: withdrawal.userId },
        data: { zemenitCoin: { increment: withdrawal.amount } },
      }),
      prisma.notification.create({
        data: {
          userId: withdrawal.userId,
          message: `Your withdrawal of ${withdrawal.amount} coins was rejected and refunded.`,
        },
      }),
    ]);
  }

  return NextResponse.json({ message: "Withdrawal status updated" });
}
