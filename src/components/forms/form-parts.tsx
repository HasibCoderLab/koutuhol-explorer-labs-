"use client";

import type { ReactNode } from "react";
import { LuCircleAlert, LuCircleCheck } from "react-icons/lu";
import { brandButton } from "@/lib/button-styles";
import { cn } from "@/lib/utils";

export function FieldErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-[12.5px] leading-5 font-medium text-[#fca5a5]">
      {message}
    </p>
  );
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-[#f87171]/25 bg-[#f87171]/10 px-3.5 py-3 text-[13px] leading-6 text-[#fecaca]"
    >
      <LuCircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#fca5a5]" />
      <span>{children}</span>
    </div>
  );
}

interface FormSuccessProps {
  title: string;
  body: string;
  actionLabel: string;
  onReset: () => void;
  className?: string;
}

export function FormSuccess({ title, body, actionLabel, onReset, className }: FormSuccessProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "glass-panel relative flex flex-col items-start overflow-hidden rounded-3xl p-7 sm:p-9",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-brand-cyan/15 blur-3xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/70 to-transparent"
      />
      <span className="relative flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-cyan via-brand-blue to-brand-purple text-[#050711] shadow-[0_0_34px_-8px_rgba(0,217,255,0.7)]">
        <LuCircleCheck aria-hidden="true" className="size-7" />
      </span>
      <h3 className="font-heading relative mt-6 text-2xl leading-snug font-bold text-balance text-foreground">
        {title}
      </h3>
      <p className="relative mt-3 max-w-md text-[15px] leading-8 text-muted-foreground">{body}</p>
      <button
        type="button"
        onClick={onReset}
        className={cn(brandButton({ variant: "outline", size: "md" }), "relative mt-7")}
      >
        {actionLabel}
      </button>
    </div>
  );
}
