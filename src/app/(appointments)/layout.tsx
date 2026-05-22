"use client";

import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { PrivateLayout } from "@/features/appointments/layouts/private-layout";

export default function AppointmentsLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <PrivateLayout>{children}</PrivateLayout>
    </ProtectedRoute>
  );
}
