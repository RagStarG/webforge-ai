import React from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";

type AlertVariant = "info" | "success" | "warning" | "error";

export interface AlertProps {
  readonly variant?: AlertVariant;
  readonly title?: string;
  readonly message: string;
  readonly className?: string;
  readonly action?: React.ReactNode;
}

const styles: Record<
  AlertVariant,
  { container: string; icon: React.ReactNode }
> = {
  info: {
    container: "border-[#06B6D4]/30 bg-[#06B6D4]/10 text-[#CFFAFE]",
    icon: <Info className="h-4 w-4 shrink-0 text-[#06B6D4]" />,
  },
  success: {
    container: "border-[#22C55E]/30 bg-[#22C55E]/10 text-[#DCFCE7]",
    icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#22C55E]" />,
  },
  warning: {
    container: "border-amber-500/30 bg-amber-500/10 text-amber-100",
    icon: <TriangleAlert className="h-4 w-4 shrink-0 text-amber-400" />,
  },
  error: {
    container: "border-[#EF4444]/35 bg-[#EF4444]/10 text-[#FEE2E2]",
    icon: <AlertCircle className="h-4 w-4 shrink-0 text-[#EF4444]" />,
  },
};

export function Alert({
  variant = "info",
  title,
  message,
  className = "",
  action,
}: AlertProps): React.JSX.Element {
  const style = styles[variant];

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${style.container} ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5" aria-hidden="true">
          {style.icon}
        </div>
        <div className="space-y-0.5">
          {title ? <p className="font-medium text-xs sm:text-sm">{title}</p> : null}
          <p className="text-xs leading-relaxed opacity-90">{message}</p>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
