"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { WebForgeLogo } from "@/components/brand/WebForgeLogo";
import { Button } from "@/components/ui/Button";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";

const marketingLinks = [
  { href: "#", label: "Home", active: true },
  { href: "#architecture", label: "Architecture", active: false },
  { href: "#features", label: "Features", active: false },
  { href: "#pricing", label: "Pricing", active: false },
  { href: "#faq", label: "FAQ", active: false },
] as const;

export function MarketingNavbar(): React.JSX.Element {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0A0A0C]/85 backdrop-blur-xl">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2.5 focus:z-50 focus:rounded-lg focus:bg-[var(--accent-primary)] focus:px-3 focus:py-1.5 focus:text-xs focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#FAFAFA]"
        >
          <WebForgeLogo size={30} />
          <span>WebForge AI</span>
        </Link>

        <nav
          aria-label="Marketing navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {marketingLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`text-xs font-medium transition-colors ${
                item.active
                  ? "text-[var(--accent-primary)]"
                  : "text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeSwitcher />
          <Link
            href="/auth"
            className="px-3 py-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
          >
            Log In
          </Link>
          <Link href="/dashboard">
            <Button
              variant="secondary"
              size="sm"
              className="rounded-full px-4"
            >
              Get Started
            </Button>
          </Link>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.1] bg-[#121216] text-[#A1A1AA] md:hidden cursor-pointer"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-white/[0.08] bg-[#121216] px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-2">
            {marketingLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-[#A1A1AA] hover:bg-white/[0.05] hover:text-[#FAFAFA]"
              >
                {item.label}
              </a>
            ))}
            <div className="flex gap-2 pt-2">
              <Link href="/auth" className="flex-1">
                <Button variant="secondary" size="sm" className="w-full">
                  Log In
                </Button>
              </Link>
              <Link href="/dashboard" className="flex-1">
                <Button variant="primary" size="sm" className="w-full">
                  Get Started
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
