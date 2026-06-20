"use client";

import { ReactNode, useEffect, useState } from "react";
import { AppFrame } from "@/components/AppFrame";

type AppFrameGateProps = {
  children: ReactNode;
};

/**
 * Keeps static generation stable when a workspace has duplicate React installs
 * while preserving the full navigation/auth chrome immediately after hydration.
 */
export function AppFrameGate({ children }: AppFrameGateProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <>{children}</>;
  }

  return <AppFrame>{children}</AppFrame>;
}
