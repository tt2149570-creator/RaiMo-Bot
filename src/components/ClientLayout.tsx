"use client";

import { SessionProvider, useSession } from "next-auth/react";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  useEffect(() => {
    if (status === "unauthenticated" && !isAuthPage) {
      router.replace("/login");
    }
  }, [status, isAuthPage, router]);

  if (status === "loading" && !isAuthPage) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-zinc-950 gap-4">
        <Loader2 className="animate-spin text-yellow-500" size={40} />
        <p className="text-zinc-500 font-bold uppercase tracking-[0.3em] text-xs">Authenticating...</p>
      </div>
    );
  }

  if (status === "unauthenticated" && !isAuthPage) return null;

  return <>{children}</>;
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  return (
    <SessionProvider>
      <AuthGuard>
        {!isAuthPage ? (
          <div className="flex bg-zinc-950 text-zinc-100">
            <Sidebar />
            <main className="flex-1 ml-72 min-h-screen bg-[url('/grid.svg')] bg-repeat">
              <Navbar />
              <div className="p-10 max-w-7xl mx-auto">
                {children}
              </div>
            </main>
          </div>
        ) : (
          <div className="min-h-screen bg-zinc-950">
            {children}
          </div>
        )}
      </AuthGuard>
    </SessionProvider>
  );
}
