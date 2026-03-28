"use client";

import { cn } from "@/lib/utils";
import { Home, HeartPulse, Stethoscope } from "lucide-react";

type CategoryType = "home" | "lifestyle" | "doctor";

interface RoadmapCardProps {
  action: string;
  category: CategoryType;
  priority: 1 | 2 | 3;
  hindi: string;
}

const categoryConfig: Record<
  CategoryType,
  { icon: typeof Home; label: string; color: string; bg: string }
> = {
  home: {
    icon: Home,
    label: "Home Remedy",
    color: "text-emerald-600",
    bg: "bg-emerald-50 border-emerald-200",
  },
  lifestyle: {
    icon: HeartPulse,
    label: "Lifestyle",
    color: "text-amber-600",
    bg: "bg-amber-50 border-amber-200",
  },
  doctor: {
    icon: Stethoscope,
    label: "Doctor Visit",
    color: "text-red-600",
    bg: "bg-red-50 border-red-200",
  },
};

const priorityBadge: Record<1 | 2 | 3, string> = {
  1: "bg-red-100 text-red-700",
  2: "bg-amber-100 text-amber-700",
  3: "bg-slate-100 text-slate-600",
};

export default function RoadmapCard({
  action,
  category,
  priority,
  hindi,
}: RoadmapCardProps) {
  const config = categoryConfig[category];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "rounded-xl border p-4 transition-all card-hover",
        config.bg
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center",
            "bg-white shadow-sm"
          )}
        >
          <Icon className={cn("w-4 h-4", config.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={cn(
                "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full",
                priorityBadge[priority]
              )}
            >
              P{priority}
            </span>
            <span className={cn("text-xs font-medium", config.color)}>
              {config.label}
            </span>
          </div>
          <p className="text-sm font-medium text-slate-800 leading-relaxed">
            {action}
          </p>
          <p className="text-xs text-slate-500 mt-1">{hindi}</p>
        </div>
      </div>
    </div>
  );
}
