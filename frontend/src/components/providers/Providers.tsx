"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { BubbleCursor } from "@/components/motion/BubbleCursor";
import { ScrollProgressBar } from "@/components/motion/MotionPrimitives";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/ui/Toast";

export function Providers({
  children,
}: {
  readonly children: React.ReactNode;
}): React.JSX.Element {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ScrollProgressBar />
        <BubbleCursor zIndex={60} />
        <ToastProvider>{children}</ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
