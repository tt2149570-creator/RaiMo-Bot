import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    // Top Miners (by coins mined)
    const topMiners = await prisma.miningHistory.groupBy({
      by: ['userId'],
      _sum: {
        coinsMined: true,
      },
      orderBy: {
        _sum: {
          coinsMined: 'desc',
        },
      },
      take: 10,
    });

    const minersWithDetails = await Promise.all(
      topMiners.map(async (m) => {
        const user = await prisma.user.findUnique({ where: { id: m.userId } });
        return {
          name: user?.username || "Unknown",
          value: `${m._sum.coinsMined?.toFixed(1) || 0} ZC`,
          avatar: user?.username?.substring(0, 2).toUpperCase() || "??"
        };
      })
    );

    // Richest Users
    const richestUsers = await prisma.wallet.findMany({
      orderBy: {
        zemenitCoin: 'desc',
      },
      take: 10,
      include: {
        user: true,
      },
    });

    const richWithDetails = richestUsers.map(w => ({
      name: w.user.username,
      value: `${w.zemenitCoin.toFixed(1)} ZC`,
      avatar: w.user.username.substring(0, 2).toUpperCase()
    }));

    // Top Sellers (by rating)
    const products = await prisma.product.findMany({
      include: {
        ratings: true,
        seller: true,
      }
    });

    const sellerRatings: Record<string, { totalStars: number, count: number, name: string }> = {};

    products.forEach(p => {
      const sellerId = p.sellerId;
      if (!sellerRatings[sellerId]) {
        sellerRatings[sellerId] = { totalStars: 0, count: 0, name: p.seller.username };
      }
      p.ratings.forEach(r => {
        sellerRatings[sellerId].totalStars += r.stars;
        sellerRatings[sellerId].count += 1;
      });
    });

    const topSellers = Object.values(sellerRatings)
      .map(s => ({
        name: s.name,
        avgRating: s.count > 0 ? (s.totalStars / s.count).toFixed(1) : "0.0",
        avatar: s.name.substring(0, 2).toUpperCase()
      }))
      .sort((a, b) => parseFloat(b.avgRating) - parseFloat(a.avgRating))
      .slice(0, 10)
      .map(s => ({
        name: s.name,
        value: `${s.avgRating} Rating`,
        avatar: s.avatar
      }));

    return NextResponse.json({
      miners: minersWithDetails,
      sellers: topSellers,
      rich: richWithDetails
    });
  } catch (error) {
    console.error("Leaderboard API Error:", error);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}
