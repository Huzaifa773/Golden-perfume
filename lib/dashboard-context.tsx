// lib/dashboard-context.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

export type DashboardView = "admin" | "user";

interface DashboardContextValue {
  activeView: DashboardView;
  isAdmin: boolean;
  setActiveView: (view: DashboardView) => void;
  switchToUserDashboard: () => void;
  switchToAdminPanel: () => void;
}

const DashboardContext = createContext<DashboardContextValue | undefined>(undefined);

const STORAGE_KEY = "mc_dashboard_view";

export function DashboardModeProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();

  const isAdmin =
    session?.user?.role?.toLowerCase() === "admin" ||
    Boolean(session?.user?.isAdmin);

  const [activeView, setActiveViewState] = useState<DashboardView>("user");

  // Restore persisted mode on mount and when role resolves
  useEffect(() => {
    if (!isAdmin) {
      setActiveViewState("user");
      return;
    }

    if (pathname?.startsWith("/admin")) {
      setActiveViewState("admin");
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, "admin");
      }
      return;
    }

    if (pathname?.startsWith("/dashboard")) {
      setActiveViewState("user");
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, "user");
      }
      return;
    }

    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "admin" || saved === "user") {
        setActiveViewState(saved);
      } else {
        setActiveViewState("admin");
      }
    }
  }, [isAdmin, pathname]);

  const setActiveView = (view: DashboardView) => {
    const resolved: DashboardView = isAdmin ? view : "user";
    setActiveViewState(resolved);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, resolved);
    }
  };

  const switchToUserDashboard = () => setActiveView("user");
  const switchToAdminPanel = () => setActiveView("admin");

  return (
    <DashboardContext.Provider
      value={{
        activeView,
        isAdmin,
        setActiveView,
        switchToUserDashboard,
        switchToAdminPanel,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboardMode() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error("useDashboardMode must be used within DashboardModeProvider");
  }
  return ctx;
}
