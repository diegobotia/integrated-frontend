import * as React from "react";
import { cn } from "@/shared/lib/utils";

interface DrawerSectionProps {
  icon?: React.ReactNode;
  title: string;
  children: React.ReactNode;
  className?: string;
  noBorder?: boolean;
}

export function DrawerSection({ icon, title, children, className, noBorder }: DrawerSectionProps) {
  return (
    <section className={className}>
      <p className="text-[1.1rem] font-bold font-mono tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
        {icon}
        {title}
      </p>
      <div className={cn(
        noBorder
          ? "flex flex-col"
          : "rounded-lg border border-border overflow-visible bg-card divide-y divide-border/50"
      )}>
        {children}
      </div>
    </section>
  );
}
