"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import Link from "next/link";
import { Pickaxe, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });

      if (res?.error) {
        toast.error("Invalid credentials");
      } else {
        toast.success("Welcome to Zemenit!");
        router.push("/");
      }
    } catch (error) {
      toast.error("Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-950 overflow-hidden">
      <div className="hidden md:flex md:w-1/2 relative bg-zinc-900 items-center justify-center p-20">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-yellow-500/5 to-transparent" />

        <div className="relative z-10 space-y-8 max-w-md">
          <div className="w-20 h-20 bg-yellow-500 rounded-[28px] flex items-center justify-center shadow-[0_0_50px_rgba(234,179,8,0.2)]">
            <Pickaxe size={40} className="text-zinc-950" />
          </div>
          <div className="space-y-4">
            <h1 className="text-6xl font-black italic tracking-tighter text-white">THE FUTURE OF <span className="text-yellow-500">TRADING.</span></h1>
            <p className="text-zinc-500 text-lg leading-relaxed">Join thousands of elite traders in the most advanced game asset ecosystem.</p>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-10">
            <div className="glass p-6 rounded-3xl space-y-2">
              <ShieldCheck className="text-yellow-500" />
              <p className="text-xs font-black uppercase text-white">Encrypted</p>
            </div>
            <div className="glass p-6 rounded-3xl space-y-2">
              <Loader2 className="text-yellow-500" />
              <p className="text-xs font-black uppercase text-white">Fast Sync</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 relative">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="max-w-md w-full space-y-12"
        >
          <div className="space-y-2">
            <h2 className="text-4xl font-black tracking-tight text-white">Sign In</h2>
            <p className="text-zinc-500 font-medium italic">Authorized personnel only.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] ml-2">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500/50 text-white transition-all"
                  placeholder="Enter username"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] ml-2">Secure Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-yellow-500/20 focus:border-yellow-500/50 text-white transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-500 text-zinc-950 py-5 rounded-2xl font-black italic flex items-center justify-center gap-3 hover:bg-yellow-400 active:scale-[0.98] transition-all shadow-xl shadow-yellow-500/10 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" /> : <>ACCESS ACCOUNT <ArrowRight size={20} /></>}
            </button>
          </form>

          <div className="pt-8 border-t border-zinc-900 text-center">
            <p className="text-zinc-500 text-sm font-medium">
              Don't have credentials?{" "}
              <Link href="/register" className="text-yellow-500 hover:text-yellow-400 font-bold transition-colors">Apply for Account</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
