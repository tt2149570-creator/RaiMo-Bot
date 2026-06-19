"use client";

import { useEffect, useState, useRef } from "react";
import {
  PlusCircle,
  MinusCircle,
  History,
  CreditCard,
  Copy,
  Upload,
  CheckCircle,
  Clock,
  XCircle,
  Loader2
} from "lucide-react";
import { toast } from "react-hot-toast";
import { formatPrice, cn } from "@/lib/utils";

export default function WalletPage() {
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw" | "history">("history");

  // Deposit Form
  const [depositAmount, setDepositAmount] = useState("");
  const [txLastFive, setTxLastFive] = useState("");
  const [receiptUrl, setReceiptUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchWalletData();
  }, []);

  const fetchWalletData = async () => {
    const res = await fetch("/api/wallet");
    const json = await res.json();
    setData(json);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();
      if (res.ok) {
        setReceiptUrl(result.url);
        toast.success("Receipt uploaded!");
      } else {
        toast.error(result.error || "Upload failed");
      }
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiptUrl) {
      toast.error("Please upload the receipt first");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/wallet/deposit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: parseFloat(depositAmount),
          txLastFive,
          receiptImage: receiptUrl
        }),
      });
      if (res.ok) {
        toast.success("Deposit submitted for approval!");
        setDepositAmount("");
        setTxLastFive("");
        setReceiptUrl("");
        fetchWalletData();
        setActiveTab("history");
      }
    } catch (error) {
      toast.error("Failed to submit deposit");
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  if (!data) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-yellow-500 rounded-3xl p-8 text-zinc-950 col-span-1 md:col-span-2 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-yellow-950/70 font-bold uppercase tracking-widest text-xs mb-1">Available Balance</p>
            <h2 className="text-5xl font-black">{formatPrice(data.wallet.zemenitCoin)}</h2>
            <div className="mt-8 flex gap-4">
              <button
                onClick={() => setActiveTab("deposit")}
                className="bg-zinc-950 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-zinc-800 transition-colors"
              >
                <PlusCircle size={20} /> Deposit
              </button>
              <button
                onClick={() => setActiveTab("withdraw")}
                className="bg-yellow-600 text-yellow-950 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-yellow-700 transition-colors"
              >
                <MinusCircle size={20} /> Withdraw
              </button>
            </div>
          </div>
          <div className="absolute top-0 right-0 p-10 opacity-10">
            <CreditCard size={180} />
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-zinc-500 text-xs font-bold uppercase">Zemenit Ore</p>
              <p className="text-2xl font-black text-zinc-300">{data.wallet.zemenitOre}</p>
            </div>
            <div>
              <p className="text-zinc-500 text-xs font-bold uppercase">Coal Units</p>
              <p className="text-2xl font-black text-orange-500">{data.wallet.coal}</p>
            </div>
          </div>
          <div className="pt-4 border-t border-zinc-800 mt-4">
            <p className="text-zinc-500 text-[10px] italic">1 ZC = 1,000 MMK</p>
          </div>
        </div>
      </div>

      <div className="flex space-x-1 p-1 bg-zinc-100 dark:bg-zinc-900 rounded-2xl w-fit">
        {["history", "deposit", "withdraw"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={cn(
              "px-6 py-2.5 rounded-xl font-bold capitalize transition-all",
              activeTab === tab
                ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white shadow-sm"
                : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "history" && (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-zinc-50 dark:bg-zinc-800/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-zinc-500 uppercase">Transaction</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-zinc-500 uppercase">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-zinc-500 uppercase">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-zinc-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {data.transactions.map((tx: any) => (
                <tr key={tx.id}>
                  <td className="px-6 py-4">
                    <p className="font-bold">{tx.description}</p>
                    <p className="text-xs text-zinc-500 uppercase tracking-tight">{tx.type}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn("font-black", tx.amount > 0 ? "text-green-500" : "text-red-500")}>
                      {tx.amount > 0 ? "+" : ""}{tx.amount} ZC
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">
                    {new Date(tx.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-green-500 bg-green-500/10 w-fit px-3 py-1 rounded-full">
                      <CheckCircle size={12} /> COMPLETED
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.transactions.length === 0 && <div className="p-10 text-center text-zinc-500 italic">No transaction history</div>}
        </div>
      )}

      {activeTab === "deposit" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6">
              <h3 className="text-xl font-bold border-b border-zinc-800 pb-4">Payment Methods</h3>

              <div className="space-y-4">
                <div className="p-5 bg-zinc-800/50 rounded-2xl border border-zinc-700 group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-black text-green-500 text-lg italic">KBZPay</span>
                    <button
                      onClick={() => copyToClipboard("09442938057")}
                      className="p-2 hover:bg-zinc-700 rounded-lg transition-colors"
                    ><Copy size={16} /></button>
                  </div>
                  <p className="text-sm text-zinc-400">Account Name: <span className="text-white font-bold">Thet Naing Tun</span></p>
                  <p className="text-xl font-black mt-1">09442938057</p>
                </div>

                <div className="p-5 bg-zinc-800/50 rounded-2xl border border-zinc-700 group">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-black text-blue-500 text-lg italic">WavePay</span>
                    <button
                      onClick={() => copyToClipboard("09683861141")}
                      className="p-2 hover:bg-zinc-700 rounded-lg transition-colors"
                    ><Copy size={16} /></button>
                  </div>
                  <p className="text-sm text-zinc-400">Account Name: <span className="text-white font-bold">Sandi Hlaing</span></p>
                  <p className="text-xl font-black mt-1">09683861141</p>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleDeposit} className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 space-y-6">
            <h3 className="text-xl font-bold border-b border-zinc-800 pb-4">Submit Deposit</h3>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-500">Amount (Zemenit Coin)</label>
              <input
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                placeholder="100.0"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-white"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-500">Last 5 Digits of Transaction</label>
              <input
                type="text"
                maxLength={5}
                value={txLastFive}
                onChange={(e) => setTxLastFive(e.target.value)}
                placeholder="12345"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-500 text-white"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-500">Receipt Image</label>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "border-2 border-dashed border-zinc-700 rounded-xl p-8 text-center hover:border-yellow-500/50 transition-colors cursor-pointer relative overflow-hidden",
                  receiptUrl && "border-green-500/50"
                )}
              >
                {isUploading ? (
                  <div className="flex flex-col items-center">
                    <Loader2 className="animate-spin text-yellow-500 mb-2" />
                    <p className="text-xs text-zinc-500 font-bold">UPLOADING...</p>
                  </div>
                ) : receiptUrl ? (
                  <div className="flex flex-col items-center">
                    <CheckCircle className="text-green-500 mb-2" />
                    <p className="text-xs text-green-500 font-bold uppercase">Receipt Uploaded</p>
                    <img src={receiptUrl} className="absolute inset-0 w-full h-full object-cover opacity-10" />
                  </div>
                ) : (
                  <>
                    <Upload className="mx-auto text-zinc-500 mb-2" />
                    <p className="text-xs text-zinc-500 font-bold uppercase">Click to upload receipt</p>
                  </>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isUploading || isSubmitting}
              className="w-full bg-yellow-500 text-zinc-950 py-4 rounded-xl font-black hover:bg-yellow-400 transition-all shadow-lg disabled:opacity-50"
            >
              {isSubmitting ? "SUBMITTING..." : "SUBMIT DEPOSIT"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
