"use client";

import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { AppLayoutProps } from "@/components/layout/app-layout.types";

export function AppLayout({ children, footer }: AppLayoutProps) {
  return (
    <ProtectedRoute>
      <div className="flex h-full w-full flex-col overflow-hidden bg-muted/30">
        <main className="flex-1 min-h-0 overflow-y-auto flex flex-col p-3 bg-muted/30 gap-2">
          {children}
          {footer && (
            <div className="border-t bg-background pt-3 mt-3 shrink-0">
              {footer}
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  );
}
