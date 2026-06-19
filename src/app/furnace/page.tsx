"use client";

import { useEffect, useState } from "react";
import { Flame, Database, History, HelpCircle, ShoppingCart } from "lucide-react";
import { toast } from "react-hot-toast";
import { formatPrice } from "@/lib/utils";

export default function FurnacePage() {
  const [wallet, setWallet] = useState<any>(null);
  const [amount, setAmount] = useState(1);
  const [coalToBuy, setCoalToBuy] = useState(10);
  const [loading, setLoading] = useState(false);
  const [buyingCoal, setBuyingCoal] = useState(false);

  useEffect(() => {
    fetchWallet();
  }, []);

  const fetchWallet = async () => {
    const res = await fetch("/api/wallet");
    const data = await res.json();
    setWallet(data.wallet);
  };

  const handleSmelt = async () => {
    if (!wallet || wallet.zemenitOre < amount || wallet.coal < amount) {
      toast.error("Insufficient resources");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/furnace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success(`Successfully smelted ${amount} ores into ${data.coinsProduced} coins!`);
        fetchWallet();
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Smelting failed");
    } finally {
      setLoading(false);
    }
  };

  const buyCoal = async () => {
    setBuyingCoal(true);
    try {
      const res = await fetch("/api/furnace/coal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: coalToBuy }),
      });
      if (res.ok) {
        toast.success(`Purchased ${coalToBuy} Coal!`);
        fetchWallet();
      } else {
        const data = await res.json();
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Purchase failed");
    } finally {
      setBuyingCoal(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black text-orange-500 italic">THE FURNACE</h2>
        <p className="text-zinc-500">Burn Coal, Smelt Ore, Earn Coins.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-center">
          <Database className="mx-auto text-zinc-500 mb-2" size={32} />
          <p className="text-sm text-zinc-500 font-bold uppercase tracking-widest">Ore Inventory</p>
          <p className="text-3xl font-black text-white">{wallet?.zemenitOre || 0}</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-center">
          <Flame className="mx-auto text-orange-500 mb-2" size={32} />
          <p className="text-sm text-zinc-500 font-bold uppercase tracking-widest">Coal Inventory</p>
          <p className="text-3xl font-black text-orange-500">{wallet?.coal || 0}</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-center flex flex-col justify-center items-center gap-2">
           <ShoppingCart size={24} className="text-yellow-500" />
           <div className="flex items-center gap-2">
             <input
               type="number"
               value={coalToBuy}
               onChange={(e) => setCoalToBuy(parseInt(e.target.value) || 0)}
               className="w-16 bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-center font-bold text-sm"
             />
             <button
               onClick={buyCoal}
               disabled={buyingCoal}
               className="bg-yellow-500 text-zinc-950 px-4 py-1 rounded-lg text-xs font-black uppercase hover:bg-yellow-400 disabled:opacity-50"
             >
               Buy Coal
             </button>
           </div>
           <p className="text-[10px] text-zinc-500 font-bold">1 Coal = 1 ZC</p>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[40px] p-12 shadow-2xl">
        <div className="max-w-md mx-auto space-y-10 text-center">
          <div className="relative inline-block">
            <div className="w-40 h-40 bg-orange-500/10 rounded-full flex items-center justify-center border-8 border-orange-500/5">
              <Flame size={80} className="text-orange-500 animate-pulse" />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-zinc-950 border-4 border-white dark:border-zinc-900 p-3 rounded-2xl">
              <Database size={24} className="text-zinc-500" />
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-black text-zinc-500 uppercase tracking-[0.2em]">Quantity to Smelt</label>
              <div className="flex items-center justify-center space-x-6">
                <button
                  onClick={() => setAmount(Math.max(1, amount - 1))}
                  className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-2xl font-black hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                >-</button>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                  className="w-24 h-14 bg-transparent text-center text-4xl font-black focus:outline-none"
                />
                <button
                  onClick={() => setAmount(amount + 1)}
                  className="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-2xl font-black hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                >+</button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                <p className="text-[10px] text-zinc-500 font-bold uppercase mb-1">Requirements</p>
                <p className="font-bold text-sm text-zinc-300">{amount} Coal + {amount} Ore</p>
              </div>
              <div className="p-4 bg-green-500/5 rounded-2xl border border-green-500/10">
                <p className="text-[10px] text-green-500 font-bold uppercase mb-1">Production</p>
                <p className="font-bold text-sm text-green-500">+{amount * 4} ZC</p>
              </div>
            </div>
          </div>

          <button
            onClick={handleSmelt}
            disabled={loading || !wallet || wallet.zemenitOre < amount || wallet.coal < amount}
            className="w-full py-6 rounded-3xl bg-orange-600 text-white text-2xl font-black hover:bg-orange-500 active:scale-[0.98] disabled:bg-zinc-800 disabled:text-zinc-500 transition-all shadow-xl shadow-orange-600/20"
          >
            {loading ? "SMELTING..." : "IGNITE FURNACE"}
          </button>

          <div className="flex items-center justify-center gap-2 text-zinc-500">
            <HelpCircle size={14} />
            <p className="text-[10px] font-bold uppercase tracking-widest">Smelting takes 1 ore and 1 coal per 4 coins</p>
          </div>
        </div>
      </div>
    </div>
  );
}
