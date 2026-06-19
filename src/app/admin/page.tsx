"use client";

import { useEffect, useState } from "react";
import {
  Users,
  ShoppingCart,
  ArrowDownCircle,
  ArrowUpCircle,
  TrendingUp,
  ShieldCheck,
  Check,
  X,
  ExternalLink,
  Coins,
  Package
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import { toast } from "react-hot-toast";

export default function AdminDashboard() {
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/data");
      const data = await res.json();

      setDeposits(data.deposits || []);
      setWithdrawals(data.withdrawals || []);
      setStats(data.stats);
    } finally {
      setLoading(false);
    }
  };

  const handleDepositAction = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      const res = await fetch("/api/admin/deposits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ depositId: id, status }),
      });
      if (res.ok) {
        toast.success(`Deposit ${status.toLowerCase()}!`);
        fetchData();
      }
    } catch (error) {
      toast.error("Action failed");
    }
  };

  const handleWithdrawalAction = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      const res = await fetch("/api/admin/withdrawals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ withdrawalId: id, status }),
      });
      if (res.ok) {
        toast.success(`Withdrawal ${status.toLowerCase()}!`);
        fetchData();
      }
    } catch (error) {
      toast.error("Action failed");
    }
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black flex items-center gap-3 italic">
            <ShieldCheck className="text-red-500" /> ADMIN ENGINE
          </h1>
          <p className="text-zinc-500 font-medium">Global system management and financial oversight.</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 px-6 py-3 rounded-2xl flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs font-black uppercase tracking-tighter">System Live</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {[
          { label: "Total Users", value: stats?.totalUsers || 0, icon: Users, color: "text-blue-500" },
          { label: "Circulating Coins", value: formatPrice(stats?.circulatingCoins || 0), icon: Coins, color: "text-yellow-500" },
          { label: "Market Products", value: stats?.totalProducts || 0, icon: Package, color: "text-orange-500" },
          { label: "Gross Sales", value: formatPrice(stats?.totalSales || 0), icon: ShoppingCart, color: "text-green-500" },
          { label: "All Transactions", value: stats?.totalTransactions || 0, icon: TrendingUp, color: "text-purple-500" },
        ].map((s) => (
          <div key={s.label} className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl">
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-3 rounded-2xl bg-zinc-800", s.color)}>
                <s.icon size={24} />
              </div>
            </div>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">{s.label}</p>
            <p className="text-2xl font-black mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black flex items-center gap-2">
              <ArrowDownCircle className="text-green-500" /> Pending Deposits
            </h3>
            <span className="bg-zinc-800 px-3 py-1 rounded-full text-[10px] font-black">{deposits.filter(d => d.status === "PENDING").length} NEW</span>
          </div>

          <div className="space-y-4">
            {deposits.filter(d => d.status === "PENDING").map((dep) => (
              <div key={dep.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-zinc-800 rounded-2xl overflow-hidden cursor-zoom-in relative">
                    <img src={dep.receiptImage} alt="" className="w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div>
                    <p className="font-bold">{formatPrice(dep.amount)}</p>
                    <p className="text-xs text-zinc-500 font-medium">Tx: ****{dep.txLastFive} • User ID: {dep.userId.slice(-6)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDepositAction(dep.id, "REJECTED")}
                    className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                  ><X size={20} /></button>
                  <button
                    onClick={() => handleDepositAction(dep.id, "APPROVED")}
                    className="p-3 bg-green-500/10 text-green-500 rounded-xl hover:bg-green-500 hover:text-white transition-all"
                  ><Check size={20} /></button>
                </div>
              </div>
            ))}
            {deposits.filter(d => d.status === "PENDING").length === 0 && (
              <div className="py-12 text-center text-zinc-600 bg-zinc-900/30 rounded-3xl border-2 border-dashed border-zinc-800">
                All deposits cleared.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black flex items-center gap-2">
              <ArrowUpCircle className="text-blue-500" /> Pending Withdrawals
            </h3>
            <span className="bg-zinc-800 px-3 py-1 rounded-full text-[10px] font-black">{withdrawals.filter(w => w.status === "PENDING").length} NEW</span>
          </div>

          <div className="space-y-4">
            {withdrawals.filter(w => w.status === "PENDING").map((wit) => (
              <div key={wit.id} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex items-center justify-between group">
                <div>
                  <p className="font-black text-xl">{formatPrice(wit.amount)}</p>
                  <p className="text-xs text-zinc-500 font-bold uppercase mt-1">
                    {wit.method} • <span className="text-zinc-300">{wit.address}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleWithdrawalAction(wit.id, "REJECTED")}
                    className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                  ><X size={20} /></button>
                  <button
                    onClick={() => handleWithdrawalAction(wit.id, "APPROVED")}
                    className="p-3 bg-blue-500/10 text-blue-500 rounded-xl hover:bg-blue-500 hover:text-white transition-all"
                  ><Check size={20} /></button>
                </div>
              </div>
            ))}
            {withdrawals.filter(w => w.status === "PENDING").length === 0 && (
              <div className="py-12 text-center text-zinc-600 bg-zinc-900/30 rounded-3xl border-2 border-dashed border-zinc-800">
                No pending withdrawals.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
