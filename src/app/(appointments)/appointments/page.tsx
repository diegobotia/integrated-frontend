"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/login/context/AuthContext";

export default function AppointmentsHomePage() {
  const router = useRouter();
  const { role, isRoleLoading } = useAuth();

  useEffect(() => {
    if (isRoleLoading) return;

    switch (role) {
      case "asesor":
        router.replace("/appointments/advisor/custom-appointment");
        break;
      case "medico":
        router.replace("/appointments/doctor/agenda/day");
        break;
      default:
        router.replace("/appointments/doctor/agenda/day");
    }
  }, [role, isRoleLoading, router]);

  return null;
}
