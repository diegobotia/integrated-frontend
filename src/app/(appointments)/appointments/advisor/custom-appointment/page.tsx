"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AdvisorCustomAppointmentPage as AdvisorCustomAppointmentFlow } from "@/features/appointments/advisor/pages/advisor-custom-appointment-page";
import { useAuth } from "@/features/login/context/AuthContext";

export default function AdvisorCustomAppointmentPage() {
  const router = useRouter();
  const { role, isRoleLoading } = useAuth();

  useEffect(() => {
    if (isRoleLoading) return;
    if (role === "medico") {
      router.replace("/appointments/doctor/agenda/day");
    }
  }, [isRoleLoading, role, router]);

  if (isRoleLoading || role === "medico") {
    return null;
  }

  return <AdvisorCustomAppointmentFlow />;
}
