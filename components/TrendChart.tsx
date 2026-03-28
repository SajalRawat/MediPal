"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface DataPoint {
  date: string;
  value: number;
  unit: string;
}

interface TrendChartProps {
  parameter: string;
  points: DataPoint[];
}

export default function TrendChart({ parameter, points }: TrendChartProps) {
  if (points.length < 2) return null;

  const latest = points[points.length - 1].value;
  const previous = points[points.length - 2].value;
  const trend = latest > previous ? "up" : latest < previous ? "down" : "stable";

  const trendConfig = {
    up: { icon: TrendingUp, label: "Improving", color: "text-emerald-600", bg: "bg-emerald-50" },
    down: { icon: TrendingDown, label: "Declining", color: "text-red-600", bg: "bg-red-50" },
    stable: { icon: Minus, label: "Stable", color: "text-slate-500", bg: "bg-slate-50" },
  };

  const config = trendConfig[trend];
  const TrendIcon = config.icon;

  return (
    <div className="bg-surface rounded-2xl border border-border p-5 card-hover">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">{parameter}</h3>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full",
            config.bg,
            config.color
          )}
        >
          <TrendIcon className="w-3 h-3" />
          {config.label}
        </span>
      </div>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "var(--muted)" }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "var(--muted)" }}
              tickLine={false}
              axisLine={false}
              width={40}
            />
            <Tooltip
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border-color)",
                borderRadius: "12px",
                fontSize: "12px",
              }}
              formatter={(val) => [`${val} ${points[0]?.unit || ""}`, parameter]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="var(--primary)"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "var(--primary)", strokeWidth: 2, stroke: "#fff" }}
              activeDot={{ r: 6, stroke: "var(--primary)", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-muted mt-2">
        Latest: <span className="font-semibold text-foreground">{latest} {points[0]?.unit}</span>
      </p>
    </div>
  );
}
