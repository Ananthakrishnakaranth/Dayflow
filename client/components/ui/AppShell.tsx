"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import AppHeader from "./AppHeader";

const PUBLIC_ROUTES = ["/signin", "/signup"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

  useEffect(() => {
    if (loading) return;
    if (!user && !isPublicRoute) {
      router.replace("/signin");
    } else if (user && isPublicRoute) {
      router.replace("/employees");
    }
  }, [loading, user, isPublicRoute, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-gray-400">
        Loading...
      </div>
    );
  }

  if (!user && !isPublicRoute) return null;
  if (user && isPublicRoute) return null;

  return (
    <>
      {user && !isPublicRoute && <AppHeader />}
      {children}
    </>
  );
}
