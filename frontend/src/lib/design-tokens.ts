/**
 * WebForge AI — Design System Tokens
 * Three-layer token reference: primitive -> semantic -> component.
 */

export const designTokens = {
  colors: {
    bgPrimary: "#09090B",
    bgSecondary: "#111116",
    bgElevated: "#18181F",
    accentPrimary: "#8B5CF6",
    accentPrimaryHover: "#A78BFA",
    accentSecondary: "#06B6D4",
    accentSecondaryHover: "#22D3EE",
    textPrimary: "#FAFAFA",
    textSecondary: "#A1A1AA",
    textMuted: "#71717A",
    success: "#22C55E",
    error: "#EF4444",
    warning: "#F59E0B",
    borderSubtle: "rgba(255, 255, 255, 0.08)",
    borderStrong: "rgba(255, 255, 255, 0.14)",
  },
  radii: {
    sm: "0.5rem",
    md: "0.75rem",
    lg: "1rem",
    xl: "1.25rem",
    full: "9999px",
  },
  spacing: {
    topbarHeight: "3.5rem",
    sidebarExpanded: "15rem",
    sidebarCollapsed: "4.25rem",
  },
} as const;
