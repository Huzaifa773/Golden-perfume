// components/Page3DTransition.tsx
import React from "react";

interface Page3DTransitionProps {
  children: React.ReactNode;
}

/**
 * Zero-JS lightweight page wrapper so navigation has no extra hydration or animation overhead.
 */
export function Page3DTransition({ children }: Page3DTransitionProps) {
  return <div className="w-full flex-1 flex flex-col">{children}</div>;
}
