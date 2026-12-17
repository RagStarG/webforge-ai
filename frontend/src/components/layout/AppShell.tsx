"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { CursorSpotlight } from "@/components/motion/CursorSpotlight";
import { LilacDuskBackdrop } from "@/components/motion/LilacDuskBackdrop";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";

export function AppShell({
  children,
}: {
  readonly children: React.ReactNode;
}): React.JSX.Element {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Public marketing landing page uses its own full-bleed MarketingNavbar + Footer
  if (pathname === "/") {
    return <>{children}</>;
  }

  return (
    <div className="relative min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <CursorSpotlight />
      <LilacDuskBackdrop />

      <div className="relative z-10">
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <div className="flex min-h-[calc(100vh-3.5rem)]">
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />

          <main
            id="main-content"
            className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-8"
          >
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
