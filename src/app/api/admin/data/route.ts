import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [
    deposits,
    withdrawals,
    totalUsers,
    totalProducts,
    transactions,
    wallets,
    orders
  ] = await Promise.all([
    prisma.deposit.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.withdrawal.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.user.count(),
    prisma.product.count(),
    prisma.transaction.findMany(),
    prisma.wallet.aggregate({
      _sum: {
        zemenitCoin: true,
      }
    }),
    prisma.order.findMany()
  ]);

  const totalSalesValue = orders.reduce((sum: number, order: any) => sum + order.totalPrice, 0);

  const stats = {
    totalUsers,
    totalProducts,
    totalTransactions: transactions.length,
    circulatingCoins: wallets._sum.zemenitCoin || 0,
    totalSales: totalSalesValue,
    activeOrders: orders.length
  };

  return NextResponse.json({ deposits, withdrawals, stats });
}
