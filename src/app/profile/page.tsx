"use client";
"use client";

import { useSession } from "next-auth/react";
import {
  User,
  Calendar,
  ShoppingBag,
  TrendingUp,
  Shield,
  Settings,
  Share2,
  Copy,
  LogOut
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { toast } from "react-hot-toast";
import { signOut } from "next-auth/react";

export default function ProfilePage() {
  const { data: session } = useSession();

  const copyReferral = () => {
    navigator.clipboard.writeText("ZEMENIT-" + (session?.user as any)?.id?.slice(-8).toUpperCase());
    toast.success("Referral code copied!");
  };

  if (!session) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="relative h-48 bg-gradient-to-r from-yellow-600 to-yellow-400 rounded-[40px] overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20" />
      </div>

      <div className="px-10 -mt-20 relative z-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex items-end gap-6">
            <div className="w-32 h-32 rounded-[32px] bg-zinc-900 border-4 border-zinc-950 p-1">
              <div className="w-full h-full rounded-[28px] bg-yellow-500/10 flex items-center justify-center text-yellow-500 text-4xl font-black border border-yellow-500/20">
                {session.user?.name?.[0].toUpperCase()}
              </div>
            </div>
            <div className="pb-2">
              <h1 className="text-4xl font-black">{session.user?.name}</h1>
              <div className="flex items-center gap-4 text-zinc-500 font-bold uppercase text-[10px] tracking-widest mt-1">
                <span className="flex items-center gap-1"><Shield size={12} className="text-red-500" /> {(session.user as any).role}</span>
                <span className="flex items-center gap-1"><Calendar size={12} /> Joined June 2024</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pb-2">
            <button className="p-4 bg-zinc-100 dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-all">
              <Settings size={20} className="text-zinc-500" />
            </button>
            <button
              onClick={() => signOut()}
              className="px-6 py-4 bg-red-500/10 text-red-500 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
            >
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: "Total Purchases", value: "12 Items", icon: ShoppingBag, color: "text-blue-500" },
            { label: "Sales Revenue", value: "4,500 ZC", icon: TrendingUp, color: "text-green-500" },
            { label: "Mining Rank", value: "#42 Global", icon: User, color: "text-purple-500" },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-6 rounded-3xl">
              <div className={cn("p-3 w-fit rounded-2xl bg-zinc-100 dark:bg-zinc-800 mb-4", s.color)}>
                <s.icon size={20} />
              </div>
              <p className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">{s.label}</p>
              <p className="text-xl font-black mt-0.5">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-yellow-500 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl font-black text-zinc-950">INVITE & EARN</h3>
            <p className="text-yellow-950/70 font-medium max-w-xs">Share your referral code and earn 1.0 ZC for every friend who joins.</p>
          </div>
          <div className="bg-zinc-950/10 p-2 rounded-2xl flex items-center gap-4 border border-yellow-600/20">
            <div className="px-6 py-3 font-black text-xl text-zinc-950 tracking-tighter">
              ZEMENIT-{(session.user as any).id?.slice(-8).toUpperCase()}
            </div>
            <button
              onClick={copyReferral}
              className="bg-zinc-950 text-white p-4 rounded-xl hover:bg-zinc-800 transition-colors"
            >
              <Copy size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
