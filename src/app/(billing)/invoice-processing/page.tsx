"use client";

import { useState } from "react";
import { mockProcessingInvoices } from "@/features/billing/medical-accounts/service/medicalAttentionsData";
import { InvoiceProcessingClassicView } from "@/features/billing/invoice-processing/components";
import { toast } from "sonner";

export default function InvoiceProcessingPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    toast.info("Actualizando estado del flujo...", {
      description: "Los datos se sincronizarán en unos segundos.",
    });
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsRefreshing(false);
  };

  return (
    <InvoiceProcessingClassicView
      invoices={mockProcessingInvoices}
      isLoading={isRefreshing}
      onRefresh={handleRefresh}
    />
  );
}
