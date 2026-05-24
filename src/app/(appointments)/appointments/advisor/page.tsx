"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdvisorAppointmentsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/appointments/advisor/custom-appointment");
  }, [router]);

  return null;
}
