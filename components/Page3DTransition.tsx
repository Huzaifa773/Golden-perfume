// components/Page3DTransition.tsx
"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

interface Page3DTransitionProps {
  children: React.ReactNode;
}

/**
 * Instant, non-blocking smooth page transition.
 * Avoids AnimatePresence mode="wait" so navigation has zero artificial exit delay.
 */
export function Page3DTransition({ children }: Page3DTransitionProps) {
  const pathname = usePathname();

  return (
    <motion.div
      key={pathname}
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="w-full flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  );
}
