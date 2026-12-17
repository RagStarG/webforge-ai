"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  KeyRound,
  LogIn,
  LogOut,
  Menu,
  User as UserIcon,
  Wand2,
} from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { WebForgeLogo } from "@/components/brand/WebForgeLogo";
import { env } from "@/lib/env";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import { useToast } from "@/components/ui/Toast";

export interface NavbarProps {
  readonly onOpenMobileMenu: () => void;
}

const routeTitles: Record<string, string> = {
  "/": "WebForge AI",
  "/dashboard": "Dashboard Overview",
  "/projects": "My Projects",
  "/studio": "AI Workspace",
  "/auth": "Authentication",
  "/auth/forgot-password": "Password Recovery",
  "/auth/reset-password": "Reset Password",
  "/auth/mfa": "Multi-Factor Auth",
};

export function Navbar({ onOpenMobileMenu }: NavbarProps): React.JSX.Element {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return;
    }

    let isMounted = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (isMounted) {
        setUser(data.user ?? null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setUser(session?.user ?? null);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleSignOut(): Promise<void> {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return;
    }
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
      setUser(null);
      toast.info("Signed out", "Your Supabase session has ended.");
    } finally {
      setSigningOut(false);
    }
  }

  const pageLabel = routeTitles[pathname] ?? "Workspace";

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[#b2a6f6]/15 bg-[#0e0c24]/72 backdrop-blur-2xl shadow-[0_6px_32px_-16px_rgba(95,79,184,0.45)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2.5 focus:z-50 focus:rounded-full focus:bg-[#5f4fb8] focus:px-3 focus:py-1.5 focus:text-xs focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>

      <div className="flex h-full items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#b2a6f6]/20 bg-[#191443]/80 text-[#b8b3d8] transition-colors hover:text-[#f8f6ff] lg:hidden cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link
            href="/"
            className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#f8f6ff]"
          >
            <WebForgeLogo size={28} />
            <span>WebForge AI</span>
          </Link>

          <span
            className="hidden h-4 w-px bg-[#b2a6f6]/20 sm:inline-block"
            aria-hidden="true"
          />

          <span className="hidden rounded-full border border-[#b2a6f6]/15 bg-[#191443]/60 px-2.5 py-0.5 text-[11px] font-medium text-[#d6cfff] sm:inline-block">
            {pageLabel}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeSwitcher />

          <Link href="/studio" className="hidden sm:inline-flex">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-[#b2a6f6]/25 bg-[#191443]/55 hover:bg-[#25203d]/90"
              leftIcon={<Wand2 className="h-3.5 w-3.5 text-[#b2a6f6]" />}
            >
              AI Studio
            </Button>
          </Link>

          {!env.isSupabaseConfigured ? (
            <Link href="/auth" className="inline-flex items-center">
              <StatusBadge tone="warning" label="Auth unconfigured" />
            </Link>
          ) : user ? (
            <DropdownMenu
              ariaLabel="Account menu"
              trigger={
                <span className="inline-flex h-9 items-center gap-2 rounded-full border border-[#b2a6f6]/25 bg-[#191443]/75 px-3.5 text-xs font-medium text-[#f8f6ff] transition-colors hover:border-[#b2a6f6]/45">
                  <UserIcon className="h-3.5 w-3.5 text-[#b2a6f6]" />
                  <span className="hidden max-w-[160px] truncate sm:inline">
                    {user.email}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#b8b3d8]" />
                </span>
              }
              items={[
                {
                  id: "account",
                  label: "Authentication & Session",
                  description: user.email ?? "Manage Supabase session",
                  icon: <KeyRound className="h-3.5 w-3.5 text-[#06B6D4]" />,
                  onSelect: () => router.push("/auth"),
                },
                {
                  id: "signout",
                  label: signingOut ? "Signing out..." : "Sign out",
                  icon: <LogOut className="h-3.5 w-3.5" />,
                  danger: true,
                  disabled: signingOut,
                  onSelect: () => void handleSignOut(),
                },
              ]}
            />
          ) : (
            <Link href="/auth">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<LogIn className="h-3.5 w-3.5" />}
              >
                Sign in
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
