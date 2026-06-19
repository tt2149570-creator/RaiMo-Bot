"use client";

import { Bell, Menu, User, Search, Settings } from "lucide-react";
import { useSession } from "next-auth/react";
import { formatPrice } from "@/lib/utils";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function Navbar() {
  const { data: session } = useSession();
  const [wallet, setWallet] = useState<any>(null);

  useEffect(() => {
    if (session) {
      fetch("/api/wallet")
        .then((res) => res.json())
        .then((data) => setWallet(data.wallet));
    }
  }, [session]);

  return (
    <header className="h-20 bg-zinc-950/50 backdrop-blur-xl border-b border-zinc-900/50 flex items-center justify-between px-10 sticky top-0 z-10">
      <div className="flex items-center gap-8">
        <div className="flex items-center lg:hidden">
          <Menu className="text-zinc-500 cursor-pointer" />
        </div>

        <div className="hidden md:flex relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-yellow-500 transition-colors" size={18} />
          <input
            type="text"
            placeholder="Search assets..."
            className="bg-zinc-900/50 border border-zinc-800 rounded-2xl pl-12 pr-6 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500/50 transition-all w-64"
          />
        </div>
      </div>

      <div className="flex items-center space-x-6">
        <AnimatePresence mode="wait">
          {wallet && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="hidden md:flex items-center space-x-6 px-6 py-2 bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-2xl border border-zinc-800/50 shadow-inner"
            >
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Balance</span>
                <span className="text-sm font-black text-yellow-500">{formatPrice(wallet.zemenitCoin)}</span>
              </div>
              <div className="w-px h-8 bg-zinc-800" />
              <div className="flex flex-col items-end">
                <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Ore</span>
                <span className="text-sm font-black text-zinc-200">{wallet.zemenitOre}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 cursor-pointer group-hover:text-white group-hover:bg-zinc-800 transition-all">
              <Bell size={20} />
            </div>
            <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-yellow-500 rounded-full border-2 border-zinc-950 shadow-[0_0_10px_rgba(234,179,8,0.5)]" />
          </div>

          <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 cursor-pointer hover:text-white hover:bg-zinc-800 transition-all">
            <Settings size={20} />
          </div>

          <div className="w-px h-6 bg-zinc-800 mx-2" />

          <div className="flex items-center space-x-4 pl-2 cursor-pointer group">
            <div className="flex flex-col items-end">
              <span className="text-sm font-black text-white group-hover:text-yellow-500 transition-colors">{session?.user?.name}</span>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-tighter">{(session?.user as any)?.role}</span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-zinc-900 border border-zinc-800 p-1 group-hover:border-yellow-500/50 transition-all overflow-hidden shadow-xl">
              {session?.user?.image ? (
                <img src={session.user.image} alt="Avatar" className="w-full h-full object-cover rounded-xl" />
              ) : (
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center text-zinc-950 font-black text-lg">
                  {session?.user?.name?.[0].toUpperCase()}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
