import * as React from "react";
import { cn } from "@/lib/cn";

export type BaseLabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;

export function Label({
  className,
  ...props
}: BaseLabelProps): React.JSX.Element {
  return (
    <label
      className={cn(
        "text-sm font-medium leading-none text-foreground peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}
