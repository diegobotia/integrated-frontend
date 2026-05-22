import { useState } from "react";
import { useDrawerKeyboardNav } from "@/shared/hooks/useDrawerKeyboardNav";
import { UseAttentionDetailDrawerProps } from "@/features/billing/medical-accounts/types/attentions.types";

export function useAttentionDetailDrawer({ attention, allItems, onNavigate }: UseAttentionDetailDrawerProps) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelMotivo, setCancelMotivo] = useState("");

  const idx = allItems && attention ? allItems.findIndex((x) => x.id === attention.id) : -1;
  const hasPrev = idx > 0;
  const hasNext = allItems ? idx < allItems.length - 1 : false;

  useDrawerKeyboardNav({ open: !!attention, item: attention, allItems, idx, hasPrev, hasNext, onNavigate });

  return {
    cancelOpen,
    setCancelOpen,
    cancelMotivo,
    setCancelMotivo,
    idx,
    hasPrev,
    hasNext,
  };
}
