"use client";

import React from "react";
import { Check, Palette } from "lucide-react";
import {
  THEME_OPTIONS,
  useThemePreset,
} from "@/components/providers/ThemeProvider";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { useToast } from "@/components/ui/Toast";

export function ThemeSwitcher(): React.JSX.Element {
  const { theme, setTheme } = useThemePreset();
  const toast = useToast();

  return (
    <DropdownMenu
      ariaLabel="Switch visual theme"
      trigger={
        <span className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/12 bg-[#161622]/90 px-3 text-xs font-medium text-[#FAFAFA] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition-colors hover:border-[var(--accent-primary)]/60">
          <Palette className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
          <span className="hidden md:inline">Theme</span>
        </span>
      }
      items={THEME_OPTIONS.map((opt) => ({
        id: opt.id,
        label: opt.label,
        icon:
          theme === opt.id ? (
            <Check className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
          ) : (
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full bg-gradient-to-br ${opt.swatch}`}
            />
          ),
        onSelect: () => {
          setTheme(opt.id);
          toast.info("Theme updated", `Switched to ${opt.label}.`);
        },
      }))}
    />
  );
}
