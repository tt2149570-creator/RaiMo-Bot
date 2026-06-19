"use client";
"use client";

import { useEffect, useState } from "react";
import { Bell, Check, Trash2, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "react-hot-toast";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    const res = await fetch("/api/notifications");
    const data = await res.json();
    setNotifications(data);
    setLoading(false);
  };

  const markAsRead = async (id: string) => {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black italic">NOTIFICATIONS</h2>
        <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
          {notifications.filter(n => !n.read).length} Unread
        </span>
      </div>

      <div className="space-y-4">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={cn(
              "p-6 rounded-3xl border transition-all flex gap-4 items-start",
              notif.read
                ? "bg-zinc-100/50 dark:bg-zinc-900/50 border-zinc-100 dark:border-zinc-800"
                : "bg-white dark:bg-zinc-900 border-yellow-500/20 shadow-lg shadow-yellow-500/5"
            )}
          >
            <div className={cn(
              "p-3 rounded-2xl",
              notif.read ? "bg-zinc-200 dark:bg-zinc-800 text-zinc-500" : "bg-yellow-500 text-zinc-950"
            )}>
              <Bell size={20} />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                  <Clock size={10} /> {new Date(notif.createdAt).toLocaleString()}
                </span>
                {!notif.read && (
                  <button
                    onClick={() => markAsRead(notif.id)}
                    className="text-[10px] font-black text-yellow-500 uppercase tracking-widest hover:underline"
                  >Mark as read</button>
                )}
              </div>
              <p className={cn("text-lg", !notif.read ? "font-bold" : "text-zinc-500")}>
                {notif.message}
              </p>
            </div>
          </div>
        ))}

        {notifications.length === 0 && !loading && (
          <div className="py-20 text-center bg-zinc-900/30 rounded-3xl border-2 border-dashed border-zinc-800">
            <p className="text-zinc-500 font-bold uppercase italic">All quiet here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
