"use client";

import { cn } from "@/lib/utils";

type StatusType = "normal" | "low" | "high";
type SeverityType = "ok" | "watch" | "urgent";

interface ReportCardProps {
  name: string;
  value: string;
  unit: string;
  status: StatusType;
  hindi_summary: string;
  severity: SeverityType;
  index?: number;
}

const statusConfig: Record<
  StatusType,
  { bg: string; label: string; border: string }
> = {
  normal: {
    bg: "from-emerald-500 to-emerald-600",
    label: "Normal",
    border: "border-emerald-400/30",
  },
  low: {
    bg: "from-blue-500 to-blue-600",
    label: "Low",
    border: "border-blue-400/30",
  },
  high: {
    bg: "from-red-500 to-red-600",
    label: "Concerning",
    border: "border-red-400/30",
  },
};

const severityIcons: Record<SeverityType, string> = {
  ok: "✓",
  watch: "⚠",
  urgent: "🚨",
};

export default function ReportCard({
  name,
  value,
  unit,
  status,
  hindi_summary,
  severity,
  index = 0,
}: ReportCardProps) {
  const config = statusConfig[status];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl p-6 text-white shadow-lg animate-fade-in-up card-hover",
        `bg-gradient-to-br ${config.bg}`
      )}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Decorative circle */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
      <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/5" />

      {/* Status badge */}
      <div className="flex items-center justify-between mb-4">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold",
            "bg-white/20 backdrop-blur-sm border",
            config.border
          )}
        >
          <span>{severityIcons[severity]}</span>
          {config.label}
        </span>
      </div>

      {/* Hindi summary — large and bold as specified */}
      <p className="text-xl md:text-2xl font-bold leading-snug mb-4 relative z-10">
        {hindi_summary}
      </p>

      {/* Parameter info */}
      <div className="flex items-end justify-between relative z-10">
        <div>
          <p className="text-sm text-white/70">{name}</p>
          <p className="text-lg font-semibold">
            {value}{" "}
            <span className="text-sm font-normal text-white/60">{unit}</span>
          </p>
        </div>
        {/* Mute / TTS control placeholder */}
        <button
          className="p-2 rounded-full bg-white/15 hover:bg-white/25 transition-colors text-sm"
          title="Play audio (TTS)"
          aria-label="Play hindi summary audio"
        >
          🔊
        </button>
      </div>
    </div>
  );
}
