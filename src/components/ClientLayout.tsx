"use client";

import { SessionProvider } from "next-auth/react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { usePathname } from "next/navigation";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  return (
    <SessionProvider>
      {!isAuthPage ? (
        <div className="flex">
          <Sidebar />
          <main className="flex-1 ml-64 min-h-screen">
            <Navbar />
            <div className="p-8">
              {children}
            </div>
          </main>
        </div>
      ) : (
        <div className="min-h-screen">
          {children}
        </div>
      )}
    </SessionProvider>
  );
}
