"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  Blocks,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  LayoutTemplate,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldCheck,
  Wand2,
  X,
} from "lucide-react";
import { WebForgeLogo } from "@/components/brand/WebForgeLogo";
import { Tooltip } from "@/components/ui/Tooltip";
import { easeOutExpo } from "@/lib/motion";

export interface SidebarProps {
  readonly collapsed: boolean;
  readonly onToggleCollapse: () => void;
  readonly mobileOpen: boolean;
  readonly onCloseMobile: () => void;
}

const primaryNav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/studio", label: "Create Website", icon: Wand2 },
  { href: "/projects", label: "My Projects", icon: FolderKanban },
] as const;

const platformNav = [
  { href: "/workspace/templates", label: "Templates", icon: LayoutTemplate },
  { href: "/workspace/components", label: "Components", icon: Blocks },
  { href: "/workspace/security", label: "Security Center", icon: ShieldCheck },
  { href: "/workspace/analytics", label: "Usage Analytics", icon: Activity },
  { href: "/workspace/billing", label: "Billing", icon: CreditCard },
  { href: "/workspace/settings", label: "Settings", icon: Settings },
] as const;

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps): React.JSX.Element {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const renderItem = (
    item: {
      readonly href: string;
      readonly label: string;
      readonly icon: React.ComponentType<{ className?: string }>;
    },
    isCollapsed: boolean,
    indexKey: string,
  ) => {
    const Icon = item.icon;
    const isActive = pathname === item.href;

    const linkEl = (
      <Link
        key={indexKey}
        href={item.href}
        onClick={onCloseMobile}
        aria-current={isActive ? "page" : undefined}
        className={`group relative flex items-center gap-3 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
          isActive
            ? "text-[#f8f6ff]"
            : "text-[#b8b3d8] hover:bg-[#b2a6f6]/[0.08] hover:text-[#f8f6ff]"
        } ${isCollapsed ? "justify-center px-2" : ""}`}
      >
        {isActive ? (
          <motion.span
            layoutId={prefersReducedMotion ? undefined : "sidebar-active-bg"}
            transition={{ duration: 0.22, ease: easeOutExpo }}
            className="absolute inset-0 rounded-full border border-[#b2a6f6]/40 bg-gradient-to-r from-[#5f4fb8]/45 via-[#9a8cec]/25 to-[#d6cfff]/10 shadow-[0_0_24px_-6px_rgba(154,140,236,0.5)]"
            aria-hidden="true"
          />
        ) : null}

        <Icon
          className={`relative z-10 h-4 w-4 shrink-0 transition-colors ${
            isActive
              ? "text-[#d6cfff]"
              : "text-[#8d87c6] group-hover:text-[#f8f6ff]"
          }`}
          aria-hidden="true"
        />
        {!isCollapsed ? (
          <span className="relative z-10 truncate">{item.label}</span>
        ) : null}
      </Link>
    );

    return isCollapsed ? (
      <Tooltip key={indexKey} content={item.label} placement="right">
        {linkEl}
      </Tooltip>
    ) : (
      <React.Fragment key={indexKey}>{linkEl}</React.Fragment>
    );
  };

  const renderLinks = (isCollapsed: boolean) => (
    <nav
      aria-label="Workspace sidebar"
      className="flex-1 overflow-y-auto space-y-1 px-2.5 py-3"
    >
      {primaryNav.map((item) => renderItem(item, isCollapsed, item.label))}

      <div className="my-2.5 border-t border-[#b2a6f6]/12" />

      {platformNav.map((item) => renderItem(item, isCollapsed, item.label))}
    </nav>
  );

  return (
    <>
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 68 : 236 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.24, ease: easeOutExpo }
        }
        className="hidden lg:flex shrink-0 flex-col border-r border-[#b2a6f6]/15 bg-[#110e2d]/72 backdrop-blur-2xl sticky top-14 h-[calc(100vh-3.5rem)] select-none"
      >
        <div className="border-b border-[#b2a6f6]/12 px-2.5 py-2.5">
          <Tooltip
            content={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            placement="right"
          >
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              onClick={onToggleCollapse}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:bg-white/[0.06] hover:text-[#FAFAFA] cursor-pointer ${
                collapsed ? "justify-center px-2" : "justify-between"
              }`}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4 shrink-0" />
              ) : (
                <>
                  <span className="text-[11px] uppercase tracking-wider text-[#71717A]">
                    Workspace
                  </span>
                  <PanelLeftClose className="h-4 w-4 shrink-0" />
                </>
              )}
            </button>
          </Tooltip>
        </div>

        {renderLinks(collapsed)}
      </motion.aside>

      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            />

            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={prefersReducedMotion ? false : { x: -260 }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? undefined : { x: -260 }}
              transition={{ duration: 0.24, ease: easeOutExpo }}
              className="relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-white/[0.1] bg-[var(--bg-secondary)]"
            >
              <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-4">
                <Link
                  href="/"
                  onClick={onCloseMobile}
                  className="flex items-center gap-2.5 text-sm font-semibold text-[#FAFAFA]"
                >
                  <WebForgeLogo size={26} />
                  <span>WebForge AI</span>
                </Link>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={onCloseMobile}
                  className="rounded-lg p-1.5 text-[#A1A1AA] hover:bg-white/[0.08] hover:text-[#FAFAFA] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderLinks(false)}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
