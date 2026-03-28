"use client";

import { useState, useEffect } from "react";
import { use } from "react";
import ReportCard from "@/components/ReportCard";
import RoadmapCard from "@/components/RoadmapCard";
import {
  ChevronDown,
  ChevronUp,
  Stethoscope,
  TestTubes,
  Volume2,
  VolumeX,
  Phone,
  AlertTriangle,
} from "lucide-react";

// Mock parsed report data (this would come from /api/upload-report → Supabase)
const mockReport = {
  parameters: [
    { name: "Haemoglobin", value: "13.1", unit: "g/dL", status: "normal" as const, hindi_summary: "Aapke khoon mein haemoglobin sahi level par hai.", severity: "ok" as const },
    { name: "Vitamin D", value: "32", unit: "ng/mL", status: "normal" as const, hindi_summary: "Vitamin D ka level ab theek hai, dhoop mein rehna jaari rakhein.", severity: "ok" as const },
    { name: "Blood Sugar (Fasting)", value: "102", unit: "mg/dL", status: "high" as const, hindi_summary: "Fasting sugar thoda zyada hai. Meetha kam karein.", severity: "watch" as const },
    { name: "Vitamin B12", value: "180", unit: "pg/mL", status: "low" as const, hindi_summary: "B12 mein kami hai. Doodh, ande aur paneer zyada khaayein.", severity: "watch" as const },
    { name: "Cholesterol (Total)", value: "195", unit: "mg/dL", status: "normal" as const, hindi_summary: "Cholesterol normal range mein hai.", severity: "ok" as const },
    { name: "TSH", value: "5.8", unit: "mIU/L", status: "high" as const, hindi_summary: "Thyroid ka level thoda badha hua hai. Doctor se milein.", severity: "urgent" as const },
  ],
  overall_summary_hindi: "Aapki report mein zyaadatar values normal hain. Sugar aur thyroid par dhyaan dein.",
  overall_summary_english: "Most parameters are normal. Monitor blood sugar and thyroid function closely.",
};

const mockRoadmap = [
  { action: "Reduce sugar and refined carbs in your diet", category: "lifestyle" as const, priority: 1 as const, hindi: "Cheeni aur maida kam khaayein" },
  { action: "Include B12-rich foods: eggs, dairy, fortified cereals", category: "home" as const, priority: 2 as const, hindi: "Ande, doodh aur paneer zyada khaayein" },
  { action: "Get thyroid levels rechecked in 6 weeks", category: "doctor" as const, priority: 1 as const, hindi: "6 hafte baad thyroid ki dubara jaanch karayein" },
  { action: "Walk for 30 minutes daily after meals", category: "lifestyle" as const, priority: 2 as const, hindi: "Khaane ke baad 30 minute walk karein" },
  { action: "Get 15 minutes of morning sunlight daily", category: "home" as const, priority: 3 as const, hindi: "Subah 15 minute dhoop mein baithein" },
];

const mockDoctorTalk = {
  questions: [
    "Should I take a B12 supplement? If so, what dosage?",
    "My TSH is 5.8 — do I need medication or can we monitor it?",
    "My fasting sugar is 102 — should I get an HbA1c test?",
  ],
  statements: [
    "Tell your doctor: My Haemoglobin is 13.1, which is in the normal range.",
    "Tell your doctor: My TSH is 5.8 mIU/L, which is slightly elevated.",
    "Tell your doctor: My Vitamin B12 is 180 pg/mL, below optimal.",
  ],
  hindi_questions: [
    "Kya mujhe B12 supplement lena chahiye?",
    "TSH 5.8 hai — kya dawai ki zarurat hai?",
    "Fasting sugar 102 hai — kya HbA1c test karana chahiye?",
  ],
};

const mockFurtherTests = [
  { name: "HbA1c (Glycated Haemoglobin)", reason: "Fasting sugar is borderline. HbA1c will reveal 3-month average glucose.", confidence: "medium" as const, hindi_reason: "Sugar thoda zyada hai, 3 mahine ka average dekhne ke liye" },
  { name: "Free T3, Free T4", reason: "TSH is elevated — these tests will give a complete thyroid picture.", confidence: "high" as const, hindi_reason: "Thyroid ki poori jaankari ke liye" },
];

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [muteAll, setMuteAll] = useState(false);
  const [doctorTalkOpen, setDoctorTalkOpen] = useState(false);
  const [furtherTestsOpen, setFurtherTestsOpen] = useState(false);

  return (
    <div className="px-4 py-6 lg:px-8 lg:py-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Report Analysis</h1>
          <p className="text-sm text-muted mt-0.5">Report ID: {id}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMuteAll(!muteAll)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-medium hover:bg-surface-hover transition"
          >
            {muteAll ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {muteAll ? "Unmute" : "Mute All"}
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-semibold hover:opacity-90 transition">
            <Phone className="w-4 h-4" />
            Call Me
          </button>
        </div>
      </div>

      {/* Overall summary */}
      <div className="bg-gradient-to-r from-primary/5 to-accent/5 rounded-2xl border border-primary/10 p-6 mb-8 animate-fade-in-up">
        <p className="text-lg font-semibold leading-relaxed">
          {mockReport.overall_summary_hindi}
        </p>
        <p className="text-sm text-muted mt-2">
          {mockReport.overall_summary_english}
        </p>
      </div>

      {/* Parameter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 stagger-children">
        {mockReport.parameters.map((param, i) => (
          <ReportCard key={param.name} {...param} index={i} />
        ))}
      </div>

      {/* Recovery Roadmap */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          🗺️ Recovery Roadmap
        </h2>
        <div className="space-y-3 stagger-children">
          {mockRoadmap.map((item, i) => (
            <RoadmapCard key={i} {...item} />
          ))}
        </div>
      </div>

      {/* Doctor Talk — Collapsible */}
      <div className="bg-surface rounded-2xl border border-border mb-4 overflow-hidden">
        <button
          id="doctor-talk-toggle"
          onClick={() => setDoctorTalkOpen(!doctorTalkOpen)}
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-surface-hover transition"
        >
          <div className="flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-primary" />
            <span className="font-semibold">Doctor Talk — What to Say at Your Visit</span>
          </div>
          {doctorTalkOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {doctorTalkOpen && (
          <div className="px-6 pb-6 space-y-4 animate-fade-in-up">
            <div>
              <h3 className="text-sm font-semibold text-muted mb-2">Tell your doctor:</h3>
              <ul className="space-y-2">
                {mockDoctorTalk.statements.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">💬</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-muted mb-2">Ask your doctor:</h3>
              <ul className="space-y-2">
                {mockDoctorTalk.questions.map((q, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="w-5 h-5 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">❓</span>
                    {q}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-blue-50 rounded-xl p-3 border border-blue-100">
              <h3 className="text-sm font-semibold text-blue-800 mb-1.5">हिंदी में (In Hindi):</h3>
              <ul className="space-y-1">
                {mockDoctorTalk.hindi_questions.map((q, i) => (
                  <li key={i} className="text-sm text-blue-700">• {q}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Further Tests — Collapsible */}
      <div className="bg-surface rounded-2xl border border-border mb-8 overflow-hidden">
        <button
          id="further-tests-toggle"
          onClick={() => setFurtherTestsOpen(!furtherTestsOpen)}
          className="w-full flex items-center justify-between px-6 py-4 hover:bg-surface-hover transition"
        >
          <div className="flex items-center gap-2">
            <TestTubes className="w-5 h-5 text-amber-500" />
            <span className="font-semibold">Suggested Further Tests</span>
          </div>
          {furtherTestsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {furtherTestsOpen && (
          <div className="px-6 pb-6 animate-fade-in-up">
            <div className="space-y-3">
              {mockFurtherTests.map((test, i) => (
                <div key={i} className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-slate-800">{test.name}</span>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      test.confidence === "high" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"
                    }`}>
                      {test.confidence} confidence
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{test.reason}</p>
                  <p className="text-xs text-slate-500 mt-1">{test.hindi_reason}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-800">
                These suggestions are informational only. Consult your doctor before taking any tests.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
