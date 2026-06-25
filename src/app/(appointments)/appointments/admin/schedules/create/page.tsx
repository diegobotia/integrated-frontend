"use client";

import { useSearchParams } from "next/navigation";
import { AdminSchedulesCreatePage } from "@/features/appointments/admin/pages/admin-schedules-create-page";

export default function Page() {
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId") ?? undefined;
  return <AdminSchedulesCreatePage planId={planId} />;
}
