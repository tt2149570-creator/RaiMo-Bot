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
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "next-auth/react";

const menuItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Mining", href: "/mining", icon: Pickaxe },
  { name: "Furnace", href: "/furnace", icon: Flame },
  { name: "Marketplace", href: "/marketplace", icon: ShoppingCart },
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
    <div className="w-64 bg-zinc-100 dark:bg-zinc-900 h-screen fixed left-0 top-0 border-r border-zinc-200 dark:border-zinc-800 flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-yellow-500">ZEMENIT</h1>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors",
              pathname === item.href
                ? "bg-yellow-500/10 text-yellow-500"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800"
            )}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.name}</span>
          </Link>
        ))}

        {isAdmin && (
          <Link
            href="/admin"
            className={cn(
              "flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors mt-4",
              pathname.startsWith("/admin")
                ? "bg-red-500/10 text-red-500"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800"
            )}
          >
            <ShieldAlert size={20} />
            <span className="font-medium">Admin Panel</span>
          </Link>
        )}
      </nav>

      <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
        <button
          onClick={() => signOut()}
          className="flex items-center space-x-3 px-4 py-3 w-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
