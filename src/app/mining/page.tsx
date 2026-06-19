"use client";
"use client";

import { useEffect, useState } from "react";
import { Pickaxe, Timer, Zap, Trophy, History } from "lucide-react";
import { toast } from "react-hot-toast";
import { cn } from "@/lib/utils";

export default function MiningPage() {
  const [timeLeft, setTimeLeft] = useState(0);
  const [isMining, setIsMining] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    fetchHistory();
    // In a real app, we'd check the server for the actual cooldown
  }, []);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const fetchHistory = async () => {
    // In a real app, we'd have a specific endpoint for mining history
    const res = await fetch("/api/wallet");
    const data = await res.json();
    // Simplified: using transactions as history
    setHistory(data.transactions?.filter((tx: any) => tx.type === "MINING") || []);
  };

  const startMining = async () => {
    if (timeLeft > 0) return;

    setIsMining(true);
    try {
      const res = await fetch("/api/mining", { method: "POST" });
      const data = await res.json();

      if (res.ok) {
        toast.success(`Mined ${data.coinsReward} Coins! ${data.oresReward ? "Found an Ore!" : ""}`);
        setTimeLeft(60);
        fetchHistory();
      } else {
        toast.error(data.error || "Failed to mine");
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setIsMining(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black text-yellow-500">ZEMENIT MINING</h2>
        <p className="text-zinc-500">Every minute is a chance to strike gold.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 flex flex-col items-center justify-center space-y-8">
          <div className="relative">
            <div className={cn(
              "w-48 h-48 rounded-full border-8 flex items-center justify-center transition-all duration-500",
              timeLeft > 0 ? "border-zinc-100 dark:border-zinc-800" : "border-yellow-500 shadow-[0_0_30px_rgba(234,179,8,0.3)]"
            )}>
              {timeLeft > 0 ? (
                <div className="text-center">
                  <Timer size={48} className="mx-auto text-zinc-500 mb-2" />
                  <span className="text-4xl font-black">{timeLeft}s</span>
                </div>
              ) : (
                <Pickaxe size={80} className={cn("text-yellow-500", isMining && "animate-bounce")} />
              )}
            </div>
            {isMining && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-full rounded-full border-4 border-yellow-500 border-t-transparent animate-spin" />
              </div>
            )}
          </div>

          <button
            onClick={startMining}
            disabled={timeLeft > 0 || isMining}
            className={cn(
              "w-full py-5 rounded-2xl text-xl font-black transition-all",
              timeLeft > 0
                ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                : "bg-yellow-500 text-zinc-950 hover:bg-yellow-400 active:scale-95 shadow-lg"
            )}
          >
            {timeLeft > 0 ? "COOLING DOWN..." : isMining ? "MINING..." : "MINE NOW"}
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
              <Zap className="text-yellow-500" /> Mining Rewards
            </h3>
            <div className="space-y-4">
              {[0.1, 0.3, 0.5, 1.0].map((val) => (
                <div key={val} className="flex items-center justify-between p-4 bg-zinc-800/50 rounded-xl border border-zinc-700">
                  <span className="font-medium">Random Reward</span>
                  <span className="font-bold text-yellow-500">{val} ZC</span>
                </div>
              ))}
              <div className="flex items-center justify-between p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                <span className="font-bold text-yellow-500">Rare Find</span>
                <span className="font-bold text-yellow-500">1 Zemenit Ore</span>
              </div>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
              <History className="text-zinc-400" /> Recent History
            </h3>
            <div className="space-y-3">
              {history.slice(0, 5).map((h, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-zinc-500">{new Date(h.createdAt).toLocaleTimeString()}</span>
                  <span className="font-bold text-green-500">+{h.amount} ZC</span>
                </div>
              ))}
              {history.length === 0 && <p className="text-center text-zinc-600 py-4 italic">No history yet</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
