import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;

  const lastReward = await prisma.dailyReward.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  const config = await prisma.globalConfig.findUnique({ where: { id: "global" } });
  const cooldown = config?.dailyRewardCooldownSec || 86400;

  if (lastReward && Date.now() - lastReward.createdAt.getTime() < cooldown * 1000) {
    return NextResponse.json({ error: "Daily reward on cooldown" }, { status: 429 });
  }

  const coins = Math.floor(Math.random() * 5) + 1;
  const coal = Math.floor(Math.random() * 3) + 1;
  const ores = Math.random() < 0.2 ? 1 : 0;

  const rewardMsg = `${coins} Coins, ${coal} Coal, ${ores} Ores`;

  const [wallet] = await prisma.$transaction([
    prisma.wallet.update({
      where: { userId },
      data: {
        zemenitCoin: { increment: coins },
        coal: { increment: coal },
        zemenitOre: { increment: ores },
      },
    }),
    prisma.dailyReward.create({
      data: {
        userId,
        reward: rewardMsg,
      },
    }),
    prisma.transaction.create({
      data: {
        userId,
        amount: coins,
        type: "DAILY_REWARD",
        description: `Claimed daily reward: ${rewardMsg}`,
      },
    }),
  ]);

  return NextResponse.json({ reward: rewardMsg, wallet });
}
