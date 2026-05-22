"use client";

import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import "@/features/hce/styles/hce-globals.css";

export default function HceLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
