import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded px-2.5 text-xs font-semibold font-mono rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-default",
  {
    variants: {
      variant: {
        default: "border-primary bg-primary/20 text-primary",
        disabled: "border-muted-foreground/40 bg-muted text-muted-foreground",
        destructive: "border-destructive bg-destructive/20 text-destructive",
        success: "border-green-500 bg-green-500/10 text-green-600 dark:text-green-400",
        pending: "border-amber-400 bg-amber-400/10 text-amber-600 dark:text-amber-400",
        danger: "border-red-500 bg-red-500/10 text-red-600 dark:text-red-400",
        outline: "text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
