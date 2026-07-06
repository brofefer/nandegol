import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-black uppercase tracking-wide", {
  variants: {
    variant: {
      default: "bg-slate-900 text-white",
      red: "bg-red-700 text-white",
      blue: "bg-blue-800 text-white",
      gold: "bg-amber-300 text-slate-950",
      green: "bg-emerald-600 text-white",
      outline: "border border-slate-300 bg-white text-slate-700",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}

