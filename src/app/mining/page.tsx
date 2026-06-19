"use client";

import { useEffect, useState } from "react";
import { Pickaxe, Timer, Zap, History, Database, ArrowUpRight } from "lucide-react";
import { toast } from "react-hot-toast";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function MiningPage() {
  const [timeLeft, setTimeLeft] = useState(0);
  const [isMining, setIsMining] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const fetchHistory = async () => {
    const res = await fetch("/api/wallet");
    const data = await res.json();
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
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-black text-yellow-500 uppercase tracking-[0.3em]">Neural Mining Active</span>
          </div>
          <h2 className="text-5xl font-black italic tracking-tighter">ORE <span className="text-yellow-500">EXTRACTION</span></h2>
          <p className="text-zinc-500 font-medium mt-2">Scale your Zemenit portfolio through decentralized mining.</p>
        </div>

        <div className="flex gap-4">
          <div className="glass px-6 py-4 rounded-3xl flex flex-col items-end">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Hash Rate</span>
            <span className="text-xl font-black text-white">45.2 MH/s</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 flex flex-col gap-8">
          <div className="bg-zinc-900/50 border border-zinc-800/50 rounded-[40px] p-12 flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 mining-gradient pointer-events-none" />

            <div className="relative z-10 space-y-12 flex flex-col items-center w-full">
              <div className="relative">
                <motion.div
                  animate={isMining ? { rotate: 360 } : {}}
                  transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
                  className={cn(
                    "w-64 h-64 rounded-full border-[1px] border-zinc-800 flex items-center justify-center relative",
                    timeLeft > 0 ? "opacity-50" : "border-yellow-500/30"
                  )}
                >
                  <div className="absolute inset-4 rounded-full border-[1px] border-zinc-800 border-dashed" />
                  <div className="absolute inset-8 rounded-full border-[1px] border-yellow-500/20" />

                  <AnimatePresence mode="wait">
                    {timeLeft > 0 ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        className="text-center"
                      >
                        <Timer size={48} className="mx-auto text-zinc-600 mb-2" />
                        <span className="text-6xl font-black italic tracking-tighter">{timeLeft}s</span>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                      >
                        <Pickaxe
                          size={100}
                          className={cn(
                            "text-yellow-500 transition-all duration-500",
                            isMining ? "animate-bounce" : "drop-shadow-[0_0_20px_rgba(234,179,8,0.4)]"
                          )}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {isMining && (
                  <div className="absolute -inset-4 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                )}
              </div>

              <div className="w-full max-w-sm space-y-4">
                <button
                  onClick={startMining}
                  disabled={timeLeft > 0 || isMining}
                  className={cn(
                    "w-full py-6 rounded-[24px] text-xl font-black italic transition-all relative overflow-hidden group",
                    timeLeft > 0
                      ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                      : "bg-yellow-500 text-zinc-950 hover:scale-[1.02] active:scale-95 shadow-[0_20px_40px_-10px_rgba(234,179,8,0.3)]"
                  )}
                >
                  <div className="relative z-10 flex items-center justify-center gap-3 uppercase tracking-tighter">
                    {timeLeft > 0 ? "Processing Batch..." : isMining ? "Extracting..." : "Initiate Extraction"}
                    {!isMining && timeLeft === 0 && <ArrowUpRight size={24} />}
                  </div>
                  {timeLeft === 0 && !isMining && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                  )}
                </button>
                <p className="text-center text-zinc-500 text-[10px] font-black uppercase tracking-[0.2em]">Next cycle available in {timeLeft}s</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass p-8 rounded-[32px] space-y-6">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2 text-zinc-400">
                <Zap size={16} className="text-yellow-500" /> Reward Pool
              </h3>
              <div className="space-y-3">
                {[0.1, 0.3, 0.5, 1.0].map((val) => (
                  <div key={val} className="flex items-center justify-between p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800/50 group hover:border-yellow-500/30 transition-colors">
                    <span className="text-zinc-500 font-bold text-sm">Common Cluster</span>
                    <span className="font-black text-white">{val} ZC</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass p-8 rounded-[32px] flex flex-col justify-center items-center text-center space-y-4 border-yellow-500/10">
              <div className="w-16 h-16 bg-yellow-500/10 rounded-2xl flex items-center justify-center text-yellow-500 mb-2">
                <Database size={32} />
              </div>
              <h3 className="font-black italic text-xl uppercase tracking-tighter">Rare Ore Bonus</h3>
              <p className="text-zinc-500 text-xs font-medium">5% chance to discover high-purity Zemenit Ore in every extraction cycle.</p>
              <div className="px-4 py-1.5 bg-zinc-900 rounded-full border border-zinc-800 text-[10px] font-black text-yellow-500 uppercase tracking-widest">
                4.0 ZC Equivalent
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-[40px] p-8">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm font-black uppercase tracking-[0.2em] text-zinc-400 flex items-center gap-2">
                <History size={16} /> Live Logs
              </h3>
            </div>
            <div className="space-y-6">
              {history.slice(0, 8).map((h, i) => (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={i}
                  className="flex items-start gap-4"
                >
                  <div className="w-1 h-10 bg-yellow-500/20 rounded-full shrink-0" />
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-white">Extraction Successful</span>
                      <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-tighter">{new Date(h.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <p className="text-xs font-bold text-yellow-500 mt-1">+{h.amount} Zemenit Coins</p>
                  </div>
                </motion.div>
              ))}
              {history.length === 0 && (
                <div className="py-20 text-center space-y-4">
                  <Pickaxe size={40} className="mx-auto text-zinc-800" />
                  <p className="text-zinc-600 text-[10px] font-black uppercase tracking-widest italic">No extraction data found</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
