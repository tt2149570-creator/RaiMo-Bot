"use client";

import { Bell, Menu, User } from "lucide-react";
import { useSession } from "next-auth/react";
import { formatPrice } from "@/lib/utils";
import { useEffect, useState } from "react";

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
    <header className="h-16 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-8 sticky top-0 z-10">
      <div className="flex items-center lg:hidden">
        <Menu className="text-zinc-500" />
      </div>

      <div className="flex items-center space-x-6 ml-auto">
        {wallet && (
          <div className="hidden md:flex items-center space-x-4 px-4 py-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-full border border-zinc-200 dark:border-zinc-800">
            <div className="flex flex-col items-end">
              <span className="text-xs text-zinc-500 font-medium">Balance</span>
              <span className="text-sm font-bold text-yellow-500">{formatPrice(wallet.zemenitCoin)}</span>
            </div>
            <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800" />
            <div className="flex flex-col items-end">
              <span className="text-xs text-zinc-500 font-medium">Ore</span>
              <span className="text-sm font-bold text-zinc-400">{wallet.zemenitOre}</span>
            </div>
          </div>
        )}

        <div className="flex items-center space-x-3">
          <div className="relative">
            <Bell size={20} className="text-zinc-500 cursor-pointer hover:text-zinc-700 dark:hover:text-zinc-300" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-zinc-950" />
          </div>

          <div className="flex items-center space-x-3 pl-3 border-l border-zinc-200 dark:border-zinc-800">
            <div className="flex flex-col items-end">
              <span className="text-sm font-semibold">{session?.user?.name}</span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider">{(session?.user as any)?.role}</span>
            </div>
            <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center overflow-hidden border border-zinc-300 dark:border-zinc-700">
              {session?.user?.image ? (
                <img src={session.user.image} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User size={18} className="text-zinc-500" />
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
