"use client";

import { AppLayout } from "@/components/layout/AppLayout";

export default function NotFound() {
  return (
    <AppLayout>
      <div className="flex min-h-96 items-center justify-center flex-col gap-4">
        <h1 className="text-4xl font-bold text-slate-400">404</h1>
        <p className="text-slate-500">Página no encontrada</p>
      </div>
    </AppLayout>
  );
}
