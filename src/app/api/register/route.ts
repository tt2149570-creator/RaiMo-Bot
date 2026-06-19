import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { username, email, password, referralCode } = await req.json();

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username }, { email }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        referredBy: referralCode,
        wallet: {
          create: {
            zemenitCoin: 0,
            zemenitOre: 0,
            coal: 0,
          },
        },
      },
    });

    if (referralCode) {
      const referrer = await prisma.user.findUnique({
        where: { referralCode },
      });

      if (referrer) {
        const bonus = 1;
        await prisma.wallet.update({
          where: { userId: referrer.id },
          data: { zemenitCoin: { increment: bonus } },
        });
        await prisma.wallet.update({
          where: { userId: user.id },
          data: { zemenitCoin: { increment: bonus } },
        });
        await prisma.referralReward.create({
          data: {
            referrerId: referrer.id,
            referredId: user.id,
            reward: bonus,
          },
        });
      }
    }

    return NextResponse.json({ message: "User created" }, { status: 201 });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
