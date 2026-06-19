"use client";
"use client";

import { useEffect, useState } from "react";
import { Trophy, Medal, Star, TrendingUp, Coins } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<"miners" | "sellers" | "rich">("miners");

  // Mock data for leaderboard
  const miners = [
    { name: "OwnerRaiMo", value: "4,520 Sessions", rank: 1, avatar: "OR" },
    { name: "SkyTrader", value: "3,210 Sessions", rank: 2, avatar: "ST" },
    { name: "CryptoKing", value: "2,840 Sessions", rank: 3, avatar: "CK" },
    { name: "ZemenitPro", value: "1,950 Sessions", rank: 4, avatar: "ZP" },
    { name: "GoldDigger", value: "1,520 Sessions", rank: 5, avatar: "GD" },
  ];

  const sellers = [
    { name: "OwnerRaiMo", value: "5.0 Rating", rank: 1, avatar: "OR" },
    { name: "PremiumStore", value: "4.9 Rating", rank: 2, avatar: "PS" },
    { name: "GameCenter", value: "4.8 Rating", rank: 3, avatar: "GC" },
  ];

  const rich = [
    { name: "OwnerRaiMo", value: "1,000,000 ZC", rank: 1, avatar: "OR" },
    { name: "WhaleTrader", value: "450,000 ZC", rank: 2, avatar: "WT" },
  ];

  const getData = () => {
    if (activeTab === "miners") return miners;
    if (activeTab === "sellers") return sellers;
    return rich;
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
        {getData().map((user, i) => (
          <div
            key={user.name}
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
                   Rank #{user.rank}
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
        ))}
      </div>
    </div>
  );
}
