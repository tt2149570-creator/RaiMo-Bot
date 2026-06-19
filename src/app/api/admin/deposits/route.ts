import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { depositId, status } = await req.json();

  const deposit = await prisma.deposit.findUnique({
    where: { id: depositId },
  });

  if (!deposit || deposit.status !== "PENDING") {
    return NextResponse.json({ error: "Invalid deposit" }, { status: 400 });
  }

  if (status === "APPROVED") {
    await prisma.$transaction([
      prisma.deposit.update({
        where: { id: depositId },
        data: { status: "APPROVED" },
      }),
      prisma.wallet.update({
        where: { userId: deposit.userId },
        data: { zemenitCoin: { increment: deposit.amount } },
      }),
      prisma.transaction.create({
        data: {
          userId: deposit.userId,
          amount: deposit.amount,
          type: "DEPOSIT",
          description: "Deposit approved by Admin",
        },
      }),
      prisma.notification.create({
        data: {
          userId: deposit.userId,
          message: `Your deposit of ${deposit.amount} coins has been approved!`,
        },
      }),
    ]);
  } else {
    await prisma.deposit.update({
      where: { id: depositId },
      data: { status: "REJECTED" },
    });
    await prisma.notification.create({
      data: {
        userId: deposit.userId,
        message: `Your deposit of ${deposit.amount} coins has been rejected.`,
      },
    });
  }

  return NextResponse.json({ message: "Deposit status updated" });
}
