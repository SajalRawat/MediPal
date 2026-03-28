"use client";

import Link from "next/link";
import {
  Upload,
  FileText,
  Activity,
  TrendingUp,
  Heart,
  Lightbulb,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import TrendChart from "@/components/TrendChart";

// --- Mock data for the dashboard (replace with API calls to /api/progress) ---
const mockTrends = [
  {
    parameter: "Haemoglobin",
    points: [
      { date: "Jan", value: 11.2, unit: "g/dL" },
      { date: "Mar", value: 11.8, unit: "g/dL" },
      { date: "Jun", value: 12.5, unit: "g/dL" },
      { date: "Sep", value: 13.1, unit: "g/dL" },
    ],
  },
  {
    parameter: "Vitamin D",
    points: [
      { date: "Jan", value: 18, unit: "ng/mL" },
      { date: "Mar", value: 22, unit: "ng/mL" },
      { date: "Jun", value: 28, unit: "ng/mL" },
      { date: "Sep", value: 32, unit: "ng/mL" },
    ],
  },
  {
    parameter: "Blood Glucose (Fasting)",
    points: [
      { date: "Jan", value: 110, unit: "mg/dL" },
      { date: "Mar", value: 105, unit: "mg/dL" },
      { date: "Jun", value: 98, unit: "mg/dL" },
      { date: "Sep", value: 102, unit: "mg/dL" },
    ],
  },
];

const mockTips = [
  "Drink at least 8 glasses of water daily to support kidney function",
  "Include iron-rich foods like spinach and lentils to improve haemoglobin",
  "Get 15 minutes of morning sunlight for natural Vitamin D synthesis",
  "Walk for 30 minutes daily to help regulate blood sugar levels",
];

const mockLatestReport = {
  id: "demo-1",
  overall_summary_hindi:
    "Aapki report mein zyaadatar values normal hain. Haemoglobin mein sudhar hua hai. Vitamin D ab sahi level par aa raha hai.",
  overall_summary_english:
    "Most of your values are in the normal range. Haemoglobin has been improving steadily. Vitamin D is now approaching optimal levels.",
  uploaded_at: "2024-09-15",
};

export default function DashboardPage() {
  return (
    <div className="px-4 py-6 lg:px-8 lg:py-8 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
          Health Dashboard
        </h1>
        <p className="text-sm text-muted mt-1">
          Track your health trends and get personalized tips
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger-children">
        {[
          {
            icon: Upload,
            label: "Upload Report",
            href: "/upload",
            color: "from-blue-500 to-blue-600",
          },
          {
            icon: FileText,
            label: "View Reports",
            href: "/reports",
            color: "from-emerald-500 to-emerald-600",
          },
          {
            icon: Heart,
            label: "Family Health",
            href: "/family",
            color: "from-rose-500 to-rose-600",
          },
          {
            icon: Activity,
            label: "AI Analysis",
            href: "/chat",
            color: "from-violet-500 to-violet-600",
          },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            id={`quick-action-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
            className="group relative overflow-hidden rounded-2xl p-5 text-white card-hover"
          >
            <div
              className={`absolute inset-0 bg-gradient-to-br ${item.color}`}
            />
            <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-white/10 group-hover:scale-125 transition-transform duration-500" />
            <div className="relative z-10">
              <item.icon className="w-6 h-6 mb-3" />
              <p className="text-sm font-semibold">{item.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Latest Report Summary */}
      <div className="bg-surface rounded-2xl border border-border p-6 mb-8 card-hover animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Latest Report Summary</h2>
          <span className="ml-auto text-xs text-muted">
            {mockLatestReport.uploaded_at}
          </span>
        </div>
        <div className="bg-gradient-to-r from-primary/5 to-accent/5 rounded-xl p-4 border border-primary/10 mb-4">
          <p className="text-base font-medium text-foreground leading-relaxed">
            {mockLatestReport.overall_summary_hindi}
          </p>
        </div>
        <p className="text-sm text-muted leading-relaxed">
          {mockLatestReport.overall_summary_english}
        </p>
        <Link
          href={`/report/${mockLatestReport.id}`}
          className="inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
        >
          View full report <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Health Trend Charts */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">Health Trends</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5 stagger-children">
          {mockTrends.map((trend) => (
            <TrendChart key={trend.parameter} {...trend} />
          ))}
        </div>
      </div>

      {/* Daily tips */}
      <div className="bg-surface rounded-2xl border border-border p-6 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-semibold">Daily Health Tips</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {mockTips.map((tip, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100"
            >
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-200 text-amber-800 text-xs font-bold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              <p className="text-sm text-slate-700 leading-relaxed">{tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
