"use client";

import { useParams, useSearchParams } from "next/navigation";
import { DoctorAppointmentDetailsPage } from "@/features/appointments/doctor/pages/doctor-appointment-details-page";

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function Page() {
  const params = useParams<{ appointmentId: string }>();
  const searchParams = useSearchParams();
  const date = searchParams.get("date") ?? toIsoDate(new Date());
  const sedeId = Number(searchParams.get("sedeId") ?? "1") || 1;

  return (
    <DoctorAppointmentDetailsPage
      appointmentId={params.appointmentId}
      date={date}
      sedeId={sedeId}
    />
  );
}
