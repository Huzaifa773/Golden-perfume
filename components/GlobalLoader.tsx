// components/GlobalLoader.tsx
"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  Suspense,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";

type GlobalLoaderContextType = {
  isLoading: boolean;
  startLoading: (message?: string) => void;
  stopLoading: () => void;
};

const GlobalLoaderContext = createContext<GlobalLoaderContextType>({
  isLoading: false,
  startLoading: () => {},
  stopLoading: () => {},
});

export const useGlobalLoader = () => useContext(GlobalLoaderContext);

/**
 * Lightweight CSS-only Top Progress Bar on Route Transitions (Zero blocking, zero LCP penalty)
 */
function RouteProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setNavigating(true);
    setProgress(35);

    const step1 = setTimeout(() => setProgress(85), 80);
    const finish = setTimeout(() => {
      setProgress(100);
      const close = setTimeout(() => {
        setNavigating(false);
        setProgress(0);
      }, 150);
      return () => clearTimeout(close);
    }, 220);

    return () => {
      clearTimeout(step1);
      clearTimeout(finish);
    };
  }, [pathname, searchParams]);

  if (!navigating && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[9999] pointer-events-none h-[2.5px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-gold-500 via-amber-300 to-gold-400 shadow-[0_0_12px_rgba(212,175,55,0.85)] transition-all duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function GlobalLoaderProvider({ children }: { children: React.ReactNode }) {
  const [isAsyncLoading, setIsAsyncLoading] = useState(false);
  const [asyncMessage, setAsyncMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleStart = (e: CustomEvent<{ message?: string }>) => {
      setIsAsyncLoading(true);
      if (e?.detail?.message) setAsyncMessage(e.detail.message);
    };
    const handleStop = () => {
      setIsAsyncLoading(false);
      setAsyncMessage(null);
    };

    window.addEventListener("global-loading-start", handleStart as EventListener);
    window.addEventListener("global-loading-stop", handleStop);

    return () => {
      window.removeEventListener("global-loading-start", handleStart as EventListener);
      window.removeEventListener("global-loading-stop", handleStop);
    };
  }, []);

  const startLoading = useCallback((message?: string) => {
    setIsAsyncLoading(true);
    if (message) setAsyncMessage(message);
  }, []);

  const stopLoading = useCallback(() => {
    setIsAsyncLoading(false);
    setAsyncMessage(null);
  }, []);

  return (
    <GlobalLoaderContext.Provider
      value={{
        isLoading: isAsyncLoading,
        startLoading,
        stopLoading,
      }}
    >
      <Suspense fallback={null}>
        <RouteProgressBar />
      </Suspense>

      {isAsyncLoading && (
        <div className="fixed bottom-6 left-6 z-[9990] flex items-center gap-3 px-4 py-2.5 rounded-full bg-obsidian-900/95 border border-gold/40 shadow-2xl backdrop-blur-md pointer-events-none animate-fadeIn">
          <div className="w-4 h-4 rounded-full border-2 border-transparent border-t-gold border-r-gold/60 animate-spin" />
          <span className="text-xs font-serif text-ivory tracking-wider">
            {asyncMessage || "Updating Concierge..."}
          </span>
        </div>
      )}

      {children}
    </GlobalLoaderContext.Provider>
  );
}
