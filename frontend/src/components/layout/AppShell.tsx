"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { CursorSpotlight } from "@/components/motion/CursorSpotlight";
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
      {/* Ambient theme-aware aurora mesh */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="absolute -top-40 left-1/4 h-[420px] w-[620px] rounded-full blur-[140px] opacity-65"
          style={{ background: "var(--glow-primary)" }}
        />
        <div
          className="absolute bottom-0 right-1/6 h-[360px] w-[520px] rounded-full blur-[140px] opacity-55"
          style={{ background: "var(--glow-secondary)" }}
        />
        <div className="absolute inset-0 bg-forge-grid opacity-45" />
      </div>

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
