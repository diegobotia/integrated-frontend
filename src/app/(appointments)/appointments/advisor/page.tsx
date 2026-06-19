"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/login/context/AuthContext";

export default function AdvisorAppointmentsPage() {
  const router = useRouter();
  const { role, isRoleLoading } = useAuth();

  useEffect(() => {
    if (isRoleLoading) return;
    if (role === "medico") {
      router.replace("/appointments/doctor/agenda/day");
      return;
    }
    router.replace("/appointments/advisor/custom-appointment");
  }, [isRoleLoading, role, router]);

  return null;
}
