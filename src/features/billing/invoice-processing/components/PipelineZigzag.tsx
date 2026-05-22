"use client";

import { Fragment } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { STEP_CONFIG, STATUS_CONFIG, CIRCLE_PX, STATUS_BG_LINE } from "@/features/billing/invoice-processing/utils/constants";
import { PipelineZigzagProps } from "@/features/billing/invoice-processing/types/invoice.types";

export function PipelineZigzag({ inv }: PipelineZigzagProps) {
    const steps = STEP_CONFIG.map((s) => ({ step: s, detail: inv.steps[s.key] }));

    return (
        <div className="flex flex-col gap-0 w-full">
            {/* ── Nodes + connecting segments ── */}
            <div className="relative flex items-start w-full">
                {steps.map(({ step, detail }, i) => {
                    const cfg = STATUS_CONFIG[detail.status];
                    const StepIcon = step.icon;

                    return (
                        <Fragment key={step.key}>
                            {/* Connector between nodes — segmented (dotted) */}
                            {i > 0 && (() => {
                                const destStatus = steps[i].detail.status;
                                const SEGMENTS = 12;
                                const filled =
                                    destStatus === "completed" ? SEGMENTS :
                                    destStatus === "error"     ? SEGMENTS :
                                    destStatus === "processing" ? Math.round(SEGMENTS * 0.5) :
                                    0;
                                const lineClass = STATUS_BG_LINE[destStatus];
                                return (
                                    <div
                                        className="flex-1 flex items-center gap-[3px]"
                                        style={{ marginTop: CIRCLE_PX / 2 - 4 }}
                                    >
                                        {Array.from({ length: SEGMENTS }).map((_, s) => (
                                            <div
                                                key={s}
                                                className={cn(
                                                    "flex-1 h-[5px] rounded-sm transition-all duration-500",
                                                    s < filled
                                                        ? cn(lineClass, destStatus === "processing" ? "animate-pulse" : "")
                                                        : "bg-muted",
                                                )}
                                            />
                                        ))}
                                    </div>
                                );
                            })()}

                            {/* Node column: circle + label */}
                            <div
                                className="flex flex-col items-center gap-2 shrink-0"
                                style={{ width: CIRCLE_PX }}
                            >
                                <div className="rounded-full p-0">
                                    <div
                                        className={cn(
                                            "flex items-center justify-center rounded-full border-2 bg-background",
                                            "select-none shadow-sm",
                                            cfg.ringClass, cfg.textClass,
                                        )}
                                        style={{ width: CIRCLE_PX, height: CIRCLE_PX }}
                                    >
                                        {detail.status === "processing"
                                            ? <Loader2 className="h-6 w-6 animate-spin" />
                                            : <StepIcon className="h-6 w-6" />}
                                    </div>
                                </div>

                                {/* Label */}
                                <p className={cn(
                                    "text-sm font-medium leading-tight text-center whitespace-nowrap text-muted-foreground",
                                )}>
                                    {step.label}
                                </p>
                            </div>
                        </Fragment>
                    );
                })}
            </div>
        </div>
    );
}