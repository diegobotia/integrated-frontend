"use client";
import * as React from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { DrawerNavigation } from "./DrawerNavigation";
import { cn } from "@/shared/lib/utils";

// Re-export shared drawer primitives for convenience
export { DrawerSection } from "./DrawerSection";
export { DrawerRow } from "./DrawerRow";

export interface DrawerHeaderProps {
  /** Small uppercase label above the ID, e.g. "Detalle de factura" */
  label?: string;
  /** Main identifier shown in monospace, e.g. an invoice ID */
  entityId?: string;
  /** Secondary line below the ID, e.g. patient name */
  entityName?: string;
  /** Status badge rendered on the right */
  badge?: React.ReactNode;
}

export interface SharedDrawerProps<T = any> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Structured header — preferred over `title` for standard layouts */
  headerProps?: DrawerHeaderProps;
  /** Escape hatch: fully custom title node */
  title?: React.ReactNode;
  header?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerClassName?: string;
  contentClassName?: string;
  navigationProps?: {
    idx: number;
    allItems: T[];
    hasPrev: boolean;
    hasNext: boolean;
    onNavigate?: (item: T) => void;
    className?: string;
  };
}

export function SharedDrawer<T = any>({
  open,
  onOpenChange,
  headerProps,
  title,
  header,
  children,
  className = "",
  headerClassName = "",
  contentClassName = "",
  navigationProps,
}: SharedDrawerProps<T>) {
  // Resolve which header to render
  const resolvedHeader = header ?? (
    headerProps ? (
      <div className="flex items-start justify-between gap-3 pr-2">
        <div className="min-w-0">
          {headerProps.label && (
            <span className="text-[0.625rem] font-medium text-muted-foreground uppercase tracking-widest">
              {headerProps.label}
            </span>
          )}
          {headerProps.entityId && (
            <span className="block font-mono text-base text-foreground leading-tight mt-0.5">
              {headerProps.entityId}
            </span>
          )}
          {headerProps.entityName && (
            <span className="block text-sm text-muted-foreground font-normal mt-0.5">
              {headerProps.entityName}
            </span>
          )}
        </div>
        {headerProps.badge && (
          <div className="shrink-0">{headerProps.badge}</div>
        )}
      </div>
    ) : title ?? null
  );

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      direction="right"
      dismissible={false}
      modal={true}
    >
      <DrawerContent direction="right" onOverlayClick={() => onOpenChange(false)} className={cn(contentClassName, className)}>
        <DrawerHeader className={cn(resolvedHeader ? undefined : "sr-only", headerClassName, "relative")}> 
          {resolvedHeader ? (
            <DrawerTitle asChild>
              <div>{resolvedHeader}</div>
            </DrawerTitle>
          ) : (
            <DrawerTitle>Detalle</DrawerTitle>
          )}
          {/* Botón X para cerrar */}
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => onOpenChange(false)}
            className="absolute right-3 top-3 rounded-md p-1 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M13.5 4.5L4.5 13.5M4.5 4.5L13.5 13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </DrawerHeader>
        {navigationProps ? <DrawerNavigation {...navigationProps} /> : null}
        {children}
      </DrawerContent>
    </Drawer>
  );
}
