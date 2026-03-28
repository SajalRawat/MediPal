"use client";

import Link from "next/link";
import { FileText, Calendar, ArrowRight, ChevronRight } from "lucide-react";

const mockReports = [
  {
    id: "demo-1",
    uploaded_at: "2024-09-15",
    status: "done",
    summary: "Blood test — 6 parameters analyzed. Haemoglobin normal, TSH elevated.",
    param_count: 6,
    alerts: 2,
  },
  {
    id: "demo-2",
    uploaded_at: "2024-06-20",
    status: "done",
    summary: "Complete blood count — 8 parameters. All within normal range.",
    param_count: 8,
    alerts: 0,
  },
  {
    id: "demo-3",
    uploaded_at: "2024-03-10",
    status: "done",
    summary: "Lipid profile + sugar — 5 parameters. Fasting sugar borderline.",
    param_count: 5,
    alerts: 1,
  },
];

export default function ReportsListPage() {
  return (
    <div className="px-4 py-6 lg:px-8 lg:py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold">My Reports</h1>
          <p className="text-sm text-muted mt-1">
            All your uploaded medical reports
          </p>
        </div>
        <Link
          href="/upload"
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-dark transition"
        >
          Upload New <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="space-y-4 stagger-children">
        {mockReports.map((report) => (
          <Link
            key={report.id}
            href={`/report/${report.id}`}
            className="block bg-surface rounded-2xl border border-border p-5 card-hover group"
          >
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {report.summary}
                </p>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {report.uploaded_at}
                  </span>
                  <span>{report.param_count} parameters</span>
                  {report.alerts > 0 && (
                    <span className="text-amber-600 font-medium">
                      {report.alerts} alert{report.alerts > 1 ? "s" : ""}
                    </span>
                  )}
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted group-hover:text-primary transition-colors" />
            </div>
          </Link>
        ))}
      </div>

      {mockReports.length === 0 && (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 text-muted mx-auto mb-3" />
          <p className="text-lg font-semibold text-muted">No reports yet</p>
          <p className="text-sm text-muted mt-1">Upload your first report to get started</p>
        </div>
      )}
    </div>
  );
}
