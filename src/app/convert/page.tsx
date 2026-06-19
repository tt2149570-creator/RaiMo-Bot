"use client";

import { useEffect, useState } from "react";
import {
  ArrowRightLeft,
  Coins,
  TrendingUp,
  History,
  AlertCircle
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { toast } from "react-hot-toast";

export default function ConversionPage() {
  const [amount, setAmount] = useState<string>("");
  const [rate, setRate] = useState(1000);
  const [toCurrency, setToCurrency] = useState("MMK");

  const currencies = [
    { id: "MMK", name: "Myanmar Kyat", symbol: "Ks" },
    { id: "TON", name: "TON Coin", symbol: "TON" },
    { id: "USDT", name: "USDT (Tether)", symbol: "$" },
  ];

  const getResult = () => {
    const val = parseFloat(amount) || 0;
    if (toCurrency === "MMK") return val * rate;
    if (toCurrency === "TON") return val * 0.12; // Example rate
    return val * 1.15; // Example rate for USDT
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-black italic flex items-center justify-center gap-3">
          <ArrowRightLeft className="text-yellow-500" size={40} /> CURRENCY CONVERTER
        </h2>
        <p className="text-zinc-500 font-medium">Live conversion previews and exchange rates.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="bg-zinc-900 border border-zinc-800 rounded-[40px] p-10 space-y-8">
          <div className="space-y-4">
            <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest px-2">Convert From</label>
            <div className="bg-zinc-800 rounded-3xl p-6 flex items-center justify-between border border-zinc-700">
              <div className="flex items-center gap-3">
                <div className="bg-yellow-500 text-zinc-950 p-2 rounded-xl"><Coins size={24} /></div>
                <span className="font-black text-xl">ZC</span>
              </div>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="bg-transparent text-right text-2xl font-black focus:outline-none w-1/2"
              />
            </div>
          </div>

          <div className="flex justify-center -my-4 relative z-10">
            <div className="bg-yellow-500 text-zinc-950 p-4 rounded-full border-8 border-zinc-900 shadow-xl">
              <ArrowRightLeft size={24} className="rotate-90" />
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest px-2">Convert To</label>
            <div className="space-y-4">
              <div className="flex gap-2 p-1 bg-zinc-800 rounded-2xl">
                {currencies.map(c => (
                  <button
                    key={c.id}
                    onClick={() => setToCurrency(c.id)}
                    className={cn(
                      "flex-1 py-3 rounded-xl font-bold transition-all text-sm",
                      toCurrency === c.id ? "bg-zinc-700 text-white" : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >{c.id}</button>
                ))}
              </div>

              <div className="bg-zinc-800 rounded-3xl p-6 flex items-center justify-between border border-zinc-700">
                <div className="flex items-center gap-3">
                  <div className="bg-zinc-700 text-zinc-300 p-2 rounded-xl"><TrendingUp size={24} /></div>
                  <span className="font-black text-xl">{toCurrency}</span>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-yellow-500">{getResult().toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-yellow-500/10 border border-yellow-500/20 rounded-3xl flex items-start gap-4">
            <AlertCircle className="text-yellow-500 shrink-0" size={20} />
            <p className="text-xs text-zinc-400 font-medium leading-relaxed">
              Official Rate: <span className="text-white font-bold">1 ZC = {rate} MMK</span>. Rates for other currencies are estimated based on global market data.
            </p>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-[40px] p-8 space-y-6">
            <h3 className="text-xl font-black flex items-center gap-2 italic">
              <History className="text-zinc-500" /> CONVERSION HISTORY
            </h3>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center justify-between p-4 bg-zinc-800/30 rounded-2xl border border-zinc-800/50">
                  <div>
                    <p className="font-bold">100 ZC → MMK</p>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">Confirmed</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-yellow-500">100,000 Ks</p>
                    <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-1">2 hours ago</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
