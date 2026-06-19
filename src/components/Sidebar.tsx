"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Pickaxe,
  Flame,
  Wallet,
  ShoppingCart,
  User,
  ShieldAlert,
  Bell,
  Trophy,
  LogOut,
  ArrowRightLeft,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "next-auth/react";
import { motion } from "framer-motion";

const menuItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Mining", href: "/mining", icon: Pickaxe },
  { name: "Furnace", href: "/furnace", icon: Flame },
  { name: "Marketplace", href: "/marketplace", icon: ShoppingCart },
  { name: "Convert", href: "/convert", icon: ArrowRightLeft },
  { name: "Wallet", href: "/wallet", icon: Wallet },
  { name: "Leaderboard", href: "/leaderboard", icon: Trophy },
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Profile", href: "/profile", icon: User },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const isAdmin = (session?.user as any)?.role === "ADMIN";

  return (
    <div className="w-72 bg-zinc-950 h-screen fixed left-0 top-0 border-r border-zinc-800/50 flex flex-col z-20 shadow-[20px_0_50px_-20px_rgba(0,0,0,0.5)]">
      <div className="p-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-yellow-500 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(234,179,8,0.3)] group-hover:scale-110 transition-transform">
            <Pickaxe className="text-zinc-950" size={24} />
          </div>
          <h1 className="text-2xl font-black tracking-tighter text-white italic">
            ZEMENIT<span className="text-yellow-500 text-sm not-italic ml-1">TRADING</span>
          </h1>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        <div className="px-4 py-2">
          <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">Menu</p>
        </div>
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 relative overflow-hidden",
                isActive
                  ? "bg-gradient-to-r from-yellow-500/10 to-transparent text-yellow-500"
                  : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/50"
              )}
            >
              <div className="flex items-center space-x-3.5 relative z-10">
                <item.icon size={20} className={cn("transition-transform duration-300", isActive && "scale-110")} />
                <span className="font-bold text-sm tracking-tight">{item.name}</span>
              </div>
              {isActive && (
                <motion.div
                  layoutId="active-pill"
                  className="w-1.5 h-6 bg-yellow-500 rounded-full absolute right-0"
                />
              )}
              <ChevronRight size={14} className={cn("opacity-0 -translate-x-2 transition-all group-hover:opacity-100 group-hover:translate-x-0", isActive && "text-yellow-500/50")} />
            </Link>
          );
        })}

        {isAdmin && (
          <div className="mt-6 pt-6 border-t border-zinc-900">
            <div className="px-4 py-2">
              <p className="text-[10px] font-black text-red-500/50 uppercase tracking-[0.2em]">System</p>
            </div>
            <Link
              href="/admin"
              className={cn(
                "flex items-center space-x-3.5 px-4 py-3.5 rounded-2xl transition-all duration-300 mt-1",
                pathname.startsWith("/admin")
                  ? "bg-red-500/10 text-red-500"
                  : "text-zinc-500 hover:text-red-400 hover:bg-red-500/5"
              )}
            >
              <ShieldAlert size={20} />
              <span className="font-bold text-sm tracking-tight">Control Panel</span>
            </Link>
          </div>
        )}
      </nav>

      <div className="p-6 border-t border-zinc-900 bg-zinc-950/50 backdrop-blur-md">
        <button
          onClick={() => signOut()}
          className="flex items-center space-x-3.5 px-4 py-4 w-full text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-2xl transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center group-hover:bg-red-500/10 group-hover:text-red-500 transition-colors">
            <LogOut size={20} />
          </div>
          <span className="font-bold text-sm tracking-tight text-left flex-1">Logout Account</span>
        </button>
      </div>
    </div>
  );
}
