import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const { productId, quantity } = await req.json();

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.stock < quantity) {
    return NextResponse.json({ error: "Product out of stock" }, { status: 400 });
  }

  const totalPrice = product.price * quantity;
  const buyerWallet = await prisma.wallet.findUnique({ where: { userId } });

  if (!buyerWallet || buyerWallet.zemenitCoin < totalPrice) {
    return NextResponse.json({ error: "Insufficient balance" }, { status: 400 });
  }

  const [order] = await prisma.$transaction([
    prisma.order.create({
      data: {
        userId,
        productId,
        quantity,
        totalPrice,
      },
    }),
    prisma.wallet.update({
      where: { userId },
      data: { zemenitCoin: { decrement: totalPrice } },
    }),
    prisma.wallet.update({
      where: { userId: product.sellerId },
      data: { zemenitCoin: { increment: totalPrice } },
    }),
    prisma.product.update({
      where: { id: productId },
      data: { stock: { decrement: quantity } },
    }),
    prisma.transaction.create({
      data: {
        userId,
        amount: -totalPrice,
        type: "PURCHASE",
        description: `Purchased ${quantity} x ${product.name}`,
      },
    }),
    prisma.transaction.create({
      data: {
        userId: product.sellerId,
        amount: totalPrice,
        type: "SALE",
        description: `Sold ${quantity} x ${product.name}`,
      },
    }),
    prisma.notification.create({
      data: {
        userId: product.sellerId,
        message: `Your product "${product.name}" was sold!`,
      },
    }),
  ]);

  return NextResponse.json(order);
}
