import type { ComponentType, ReactNode } from "react"

import { cn } from "@/lib/utils"

export interface SummaryCardProps {
    id?: string | number;
    value: ReactNode;
    unit?: string;
    label: string;
    icon: ComponentType<{ className?: string }>;
    trend?: string;
    trendPositive?: boolean;
    className?: string;
}

export default function SummaryCard({
    value,
    unit,
    label,
    icon: Icon,
    trend,
    trendPositive,
    className,
}: SummaryCardProps) {
    return (
        <div className={cn("flex min-h-32 flex-col justify-between gap-4 rounded-xl bg-card p-4 ring-1 ring-border sm:p-5", className)}>
            {/* Header: Icon & Label */}
            <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium leading-5 text-muted-foreground">{label}</p>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/8 text-primary">
                    <Icon className="size-4" />
                </span>
            </div>

            {/* Value */}
            <div className="flex items-end justify-between gap-2">
                <p className="text-2xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-3xl">
                    {value}
                    {unit && (
                        <span className="ml-1.5 text-sm font-normal text-muted-foreground">{unit}</span>
                    )}
                </p>

                {/* Optional trend badge */}
                {trend && (
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        trendPositive
                            ? "bg-success/10 text-success"
                            : "bg-destructive/10 text-destructive"
                    }`}>
                        {trend}
                    </span>
                )}
            </div>
        </div>
    )
}
