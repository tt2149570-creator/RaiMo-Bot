"use client";

import {
  TrendingUp,
  Users,
  ShoppingCart,
  Coins,
  Clock,
  ArrowUpRight
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(null);
  const [claiming, setClaiming] = useState(false);

  const fetchDashboardData = async () => {
    if (session) {
      const res = await fetch("/api/wallet");
      const json = await res.json();
      setData(json);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [session]);

  const handleClaimDaily = async () => {
    setClaiming(true);
    try {
      const res = await fetch("/api/daily-reward", { method: "POST" });
      const json = await res.json();
      if (res.ok) {
        toast.success(`Claimed: ${json.reward}`);
        fetchDashboardData();
      } else {
        toast.error(json.error || "Failed to claim");
      }
    } catch (e) {
      toast.error("Claim failed");
    } finally {
      setClaiming(false);
    }
  };

  if (!session) return null;

  const stats = [
    { name: "Total Coins", value: formatPrice(data?.wallet?.zemenitCoin || 0), icon: Coins, color: "text-yellow-500" },
    { name: "Total Ores", value: data?.wallet?.zemenitOre || 0, icon: TrendingUp, color: "text-blue-500" },
    { name: "Mining Sessions", value: data?.transactions?.filter((t: any) => t.type === "MINING").length || 0, icon: Clock, color: "text-green-500" },
    { name: "Total Referrals", value: 0, icon: Users, color: "text-purple-500" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold">Welcome back, {session.user?.name}!</h2>
        <p className="text-zinc-500 mt-1">Here's what's happening with your account today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-500">{stat.name}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} bg-zinc-100 dark:bg-zinc-800 p-3 rounded-xl`}>
                <stat.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <h3 className="font-bold text-lg">Recent Transactions</h3>
              <Link href="/wallet" className="text-sm text-yellow-500 hover:underline">View all</Link>
            </div>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {data?.transactions?.length > 0 ? data.transactions.slice(0, 5).map((tx: any) => (
                <div key={tx.id} className="p-6 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="bg-zinc-100 dark:bg-zinc-800 p-2.5 rounded-lg">
                      <ArrowUpRight size={20} className={tx.amount > 0 ? "text-green-500" : "text-red-500"} />
                    </div>
                    <div>
                      <p className="font-semibold">{tx.description}</p>
                      <p className="text-xs text-zinc-500">{new Date(tx.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <span className={cn("font-bold", tx.amount > 0 ? "text-green-500" : "text-red-500")}>
                    {tx.amount > 0 ? "+" : ""}{tx.amount} ZC
                  </span>
                </div>
              )) : (
                <div className="p-12 text-center text-zinc-500">No transactions yet.</div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-yellow-500 rounded-2xl p-6 text-zinc-950">
            <h3 className="font-bold text-xl">Start Mining!</h3>
            <p className="mt-2 text-yellow-950/80 font-medium">Earn Zemenit Coins every minute for free.</p>
            <Link
              href="/mining"
              className="mt-6 block w-full bg-zinc-950 text-white text-center py-3 rounded-xl font-bold hover:bg-zinc-800 transition-colors"
            >
              Go to Mining
            </Link>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <h3 className="font-bold text-lg">Daily Reward</h3>
            <p className="mt-1 text-zinc-500 text-sm">Don't forget to claim your daily reward!</p>
            <button
              onClick={handleClaimDaily}
              disabled={claiming}
              className="mt-6 w-full bg-zinc-800 text-white py-3 rounded-xl font-bold hover:bg-zinc-700 transition-colors disabled:opacity-50"
            >
              {claiming ? "Claiming..." : "Claim Now"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
