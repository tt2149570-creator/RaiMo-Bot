import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  const products = await prisma.product.findMany({
    where: {
      AND: [
        category ? { category: category as any } : {},
        search ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        } : {},
      ],
    },
    include: {
      seller: { select: { username: true } },
      _count: { select: { comments: true, ratings: true } },
    },
  });

  return NextResponse.json(products);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "SELLER" && role !== "ADMIN") {
    return NextResponse.json({ error: "Only sellers or admins can create products" }, { status: 403 });
  }

  const { name, description, price, images, stock, category, accUsername, accPassword } = await req.json();

  const product = await prisma.product.create({
    data: {
      name,
      description,
      price,
      images,
      stock,
      category,
      accUsername,
      accPassword,
      sellerId: (session.user as any).id,
    },
  });

  return NextResponse.json(product);
}
