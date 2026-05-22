"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, ShieldAlert } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
} from "@/components/ui";
import type { BotEjecucionEstado } from "@/features/billing/radication/types/radication.types";

interface WaitingCaptchaAlertProps {
  executionId: string;
  botStatus: BotEjecucionEstado;
}

const POPUP_WINDOW_NAME = "captcha-window";

export function WaitingCaptchaAlert({
  botStatus,
}: WaitingCaptchaAlertProps) {
  const popupRef = useRef<Window | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  const closePopup = () => {
    const popup = popupRef.current;
    if (popup && !popup.closed) {
      popup.close();
      popupRef.current = null;
      return;
    }

    // Fallback: recover popup handle by name when ref was lost.
    try {
      const recovered = window.open("", POPUP_WINDOW_NAME);
      if (recovered && !recovered.closed) {
        recovered.close();
      }
    } catch {
      // Ignore browser-specific failures when recovering popup handle.
    }

    popupRef.current = null;
  };

  const openOrFocusPopup = () => {
    const existingPopup = popupRef.current;
    if (existingPopup && !existingPopup.closed) {
      existingPopup.focus();
      setPopupBlocked(false);
      return;
    }

    const width = 980;
    const height = 720;
    const left = Math.max(0, Math.floor((window.screen.width - width) / 2));
    const top = Math.max(0, Math.floor((window.screen.height - height) / 2));

    const popupFeatures = [
      `width=${width}`,
      `height=${height}`,
      `left=${left}`,
      `top=${top}`,
      "scrollbars=yes",
      "resizable=yes",
    ].join(",");

    const popup = window.open(
      "http://localhost:7900",
      POPUP_WINDOW_NAME,
      popupFeatures,
    );

    if (!popup) {
      setPopupBlocked(true);
      return;
    }

    popupRef.current = popup;
    popup.focus();
    setPopupBlocked(false);
  };

  useEffect(() => {
    if (
      botStatus !== "CAPTCHA_SOLVED" &&
      botStatus !== "COMPLETED" &&
      botStatus !== "COMPLETED_WITH_STOP_FLAG" &&
      botStatus !== "VALIDATION_FAILED" &&
      botStatus !== "FAILED"
    ) {
      return;
    }

    closePopup();
  }, [botStatus]);

  useEffect(() => {
    return () => {
      closePopup();
    };
  }, []);

  return (
    <Alert className="border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/50 dark:bg-amber-500/10 dark:text-amber-100">
      <ShieldAlert className="h-4 w-4" />
      <AlertTitle>Se requiere resolver CAPTCHA</AlertTitle>
      <AlertDescription className="space-y-2">
        <p className="text-xs text-current/90">
          La ejecución está esperando intervención manual.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 border-amber-400/60 bg-white text-amber-900 hover:bg-amber-100 dark:border-amber-400/40 dark:bg-amber-500/10 dark:text-amber-100"
          onClick={openOrFocusPopup}
        >
          Abrir ventana emergente
          <ExternalLink className="ml-1 h-3.5 w-3.5" />
        </Button>
        {popupBlocked && (
          <p className="text-xs text-amber-800 dark:text-amber-100/90">
            El navegador bloqueó la ventana emergente. Habilita popups e intenta de nuevo.
          </p>
        )}
      </AlertDescription>
    </Alert>
  );
}
