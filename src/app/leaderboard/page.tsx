"use client";

import { useEffect, useState } from "react";
import { Trophy, Medal, Star, TrendingUp, Coins } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<"miners" | "sellers" | "rich">("miners");
  const [data, setData] = useState<{ miners: any[], sellers: any[], rich: any[] }>({
    miners: [],
    sellers: [],
    rich: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch("/api/leaderboard");
      const json = await res.json();
      if (res.ok) {
        setData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getActiveData = () => {
    return data[activeTab] || [];
  };

  const getIcon = () => {
    if (activeTab === "miners") return <TrendingUp size={20} />;
    if (activeTab === "sellers") return <Star size={20} />;
    return <Coins size={20} />;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black italic flex items-center justify-center gap-3">
          <Trophy className="text-yellow-500" size={40} /> HALL OF FAME
        </h2>
        <p className="text-zinc-500 font-medium">The elite of Zemenit Trading Engine.</p>
      </div>

      <div className="flex justify-center">
        <div className="flex p-1 bg-zinc-900 rounded-2xl border border-zinc-800">
          {[
            { id: "miners", label: "Top Miners" },
            { id: "sellers", label: "Top Sellers" },
            { id: "rich", label: "Richest Users" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "px-8 py-3 rounded-xl font-bold transition-all whitespace-nowrap",
                activeTab === tab.id ? "bg-yellow-500 text-zinc-950 shadow-lg" : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-20 text-center font-bold text-zinc-500 animate-pulse">LOADING LEGENDS...</div>
        ) : getActiveData().length > 0 ? getActiveData().map((user: any, i: number) => (
          <div
            key={user.name + i}
            className={cn(
              "flex items-center justify-between p-6 rounded-3xl border transition-all",
              i === 0 ? "bg-yellow-500/10 border-yellow-500/30" : "bg-zinc-900 border-zinc-800"
            )}
          >
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl",
                  i === 0 ? "bg-yellow-500 text-zinc-950" : "bg-zinc-800 text-zinc-400"
                )}>
                  {user.avatar}
                </div>
                {i < 3 && (
                  <div className={cn(
                    "absolute -top-2 -left-2 w-7 h-7 rounded-full flex items-center justify-center border-2 border-zinc-950 shadow-xl",
                    i === 0 ? "bg-yellow-500 text-zinc-950" : i === 1 ? "bg-zinc-300 text-zinc-950" : "bg-orange-500 text-zinc-950"
                  )}>
                    <Medal size={14} />
                  </div>
                )}
              </div>
              <div>
                <h4 className="font-black text-lg">{user.name}</h4>
                <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-500 uppercase tracking-widest mt-0.5">
                   Rank #{i + 1}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center justify-end gap-2 text-yellow-500 font-black text-xl">
                {getIcon()} {user.value}
              </div>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Total Achievement</p>
            </div>
          </div>
        )) : (
          <div className="py-20 text-center text-zinc-500 border border-dashed border-zinc-800 rounded-3xl">
            No data yet. Be the first to reach the top!
          </div>
        )}
      </div>
    </div>
  );
}
