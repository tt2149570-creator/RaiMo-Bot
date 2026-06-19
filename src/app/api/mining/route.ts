import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;

  const lastMining = await prisma.miningHistory.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  const config = await prisma.globalConfig.findUnique({ where: { id: "global" } });
  const cooldown = config?.miningCooldownSec || 60;

  if (lastMining && Date.now() - lastMining.createdAt.getTime() < cooldown * 1000) {
    return NextResponse.json({ error: "Mining on cooldown" }, { status: 429 });
  }

  const rewardOptions = [0.1, 0.3, 0.5, 1];
  const coinsReward = rewardOptions[Math.floor(Math.random() * rewardOptions.length)];

  let oresReward = 0;
  if (Math.random() < 0.05) {
    oresReward = 1;
  }

  const [wallet, history] = await prisma.$transaction([
    prisma.wallet.update({
      where: { userId },
      data: {
        zemenitCoin: { increment: coinsReward },
        zemenitOre: { increment: oresReward },
      },
    }),
    prisma.miningHistory.create({
      data: {
        userId,
        coinsMined: coinsReward,
        oresObtained: oresReward,
      },
    }),
    prisma.transaction.create({
      data: {
        userId,
        amount: coinsReward,
        type: "MINING",
        description: `Mined ${coinsReward} coins and ${oresReward} ores`,
      },
    }),
  ]);

  return NextResponse.json({ coinsReward, oresReward, wallet });
}
