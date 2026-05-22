"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AppointmentsHomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/appointments/doctor/agenda/day");
  }, [router]);

  return null;
}
