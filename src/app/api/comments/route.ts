import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const { productId, content, parentId } = await req.json();

  const comment = await prisma.comment.create({
    data: {
      userId,
      productId,
      content,
      parentId,
    },
  });

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (product && product.sellerId !== userId) {
    await prisma.notification.create({
      data: {
        userId: product.sellerId,
        message: `New comment on your product "${product.name}"`,
      },
    });
  }

  return NextResponse.json(comment);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId");

  if (!productId) return NextResponse.json({ error: "Missing productId" }, { status: 400 });

  const comments = await prisma.comment.findMany({
    where: { productId, parentId: null },
    include: {
      user: { select: { username: true, image: true } },
      replies: {
        include: {
          user: { select: { username: true, image: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(comments);
}
