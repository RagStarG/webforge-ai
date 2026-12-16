import React from "react";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  readonly label?: string;
  readonly helperText?: string;
  readonly error?: string;
  readonly leftSlot?: React.ReactNode;
}

export function Input({
  label,
  helperText,
  error,
  leftSlot,
  id,
  className = "",
  ...props
}: InputProps): React.JSX.Element {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[#FAFAFA]/90"
        >
          {label}
        </label>
      ) : null}
      <div className="relative flex items-center">
        {leftSlot ? (
          <span className="pointer-events-none absolute left-3 text-[#A1A1AA]">
            {leftSlot}
          </span>
        ) : null}
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={`w-full rounded-lg border bg-[#09090B]/90 py-2.5 text-sm text-[#FAFAFA] placeholder:text-[#71717A] transition-colors focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/70 focus:border-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-50 ${
            leftSlot ? "pl-9 pr-3.5" : "px-3.5"
          } ${
            error
              ? "border-[#EF4444]/80 focus:ring-[#EF4444]/60"
              : "border-white/[0.1] hover:border-white/[0.18]"
          } ${className}`}
          {...props}
        />
      </div>
      {error ? (
        <p id={errorId} className="text-xs text-[#EF4444]">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-[#A1A1AA]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly label?: string;
  readonly helperText?: string;
  readonly error?: string;
}

export function Textarea({
  label,
  helperText,
  error,
  id,
  className = "",
  ...props
}: TextareaProps): React.JSX.Element {
  const generatedId = React.useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;

  return (
    <div className="space-y-1.5">
      {label ? (
        <label
          htmlFor={textareaId}
          className="block text-xs font-medium text-[#FAFAFA]/90"
        >
          {label}
        </label>
      ) : null}
      <textarea
        id={textareaId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`w-full rounded-lg border bg-[#09090B]/90 px-3.5 py-2.5 text-sm text-[#FAFAFA] placeholder:text-[#71717A] transition-colors focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/70 focus:border-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? "border-[#EF4444]/80 focus:ring-[#EF4444]/60"
            : "border-white/[0.1] hover:border-white/[0.18]"
        } ${className}`}
        {...props}
      />
      {error ? (
        <p id={errorId} className="text-xs text-[#EF4444]">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-[#A1A1AA]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  readonly label?: string;
  readonly helperText?: string;
  readonly error?: string;
  readonly options: readonly SelectOption[];
}

export function Select({
  label,
  helperText,
  error,
  options,
  id,
  className = "",
  ...props
}: SelectProps): React.JSX.Element {
  const generatedId = React.useId();
  const selectId = id ?? generatedId;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

  return (
    <div className="space-y-1.5">
      {label ? (
        <label
          htmlFor={selectId}
          className="block text-xs font-medium text-[#FAFAFA]/90"
        >
          {label}
        </label>
      ) : null}
      <select
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={`w-full rounded-lg border bg-[#09090B]/90 px-3.5 py-2.5 text-sm text-[#FAFAFA] transition-colors focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/70 focus:border-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-50 ${
          error
            ? "border-[#EF4444]/80"
            : "border-white/[0.1] hover:border-white/[0.18]"
        } ${className}`}
        {...props}
      >
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            disabled={opt.disabled}
            className="bg-[#111116] text-[#FAFAFA]"
          >
            {opt.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={errorId} className="text-xs text-[#EF4444]">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-[#A1A1AA]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
