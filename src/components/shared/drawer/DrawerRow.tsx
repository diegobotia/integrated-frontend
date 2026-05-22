import * as React from "react";
import { cn } from "@/shared/lib/utils";
import { Copy, Check } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface DrawerRowProps {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  align?: "top" | "center";
  valueClassName?: string;
  /** If provided, shows a copy-to-clipboard button with a tooltip */
  copyValue?: string;
}

export function DrawerRow({
  label,
  value,
  mono = false,
  align = "center",
  valueClassName,
  copyValue,
}: DrawerRowProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    if (!copyValue) return;
    navigator.clipboard.writeText(copyValue).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div
      className={cn(
        "flex gap-4 py-1.5 group relative z-10",
        align === "top" ? "items-start" : "items-center"
      )}
      style={{ overflow: "visible" }}
    >
      <span className="text-sm font-mono uppercase text-foreground shrink-0 font-medium tracking-wide">{label}</span>
      <div className={cn(
        "flex items-center justify-center ml-auto gap-2 relative",
      )}>
        {copyValue && (
          <div className={"ml-1 z-50"}>
            <TooltipProvider delayDuration={150}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="shrink-0 bg-zinc-50 opacity-0 group-hover:opacity-100 border border-zinc-200/70 p-[5px] hover:bg-primary/10 hover:border-primary hover:scale-110 text-muted-foreground/50 hover:text-primary transition-all duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded p-1"
                    aria-label="Copiar"
                  >
                    {copied
                      ? <Check className="h-3 w-3 text-green-500 font-bold" />
                      : <Copy className="h-3 w-3" />}
                  </button>
                </TooltipTrigger>
                <TooltipContent side="top" className="z-[99999] max-w-xs" avoidCollisions={false} style={{ overflow: 'visible' }}>{copied ? "¡Copiado!" : "Copiar"}</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}
        <span
          className={cn(
            "text-base font-semibold text-foreground text-right transition-all duration-200",
            mono && "font-mono",
            valueClassName
          )}
        >
          {value}
        </span>
      </div>
    </div>
  );
}
