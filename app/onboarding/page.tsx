"use client";

import { useState } from "react";
import { Heart, ArrowRight, ArrowLeft, Loader2, Check } from "lucide-react";
import { createClient } from "@/lib/supabase";

const STEPS = [
  { title: "Basic Info", fields: ["name", "age", "sex"] },
  { title: "Body Metrics", fields: ["weight_kg", "height_cm", "blood_group"] },
  { title: "Medical History", fields: ["allergies", "medications", "surgeries"] },
  { title: "Preferences", fields: ["phone_number", "preferred_language"] },
];

const LANGUAGES = [
  { code: "hi", label: "हिंदी (Hindi)" },
  { code: "en", label: "English" },
  { code: "mr", label: "मराठी (Marathi)" },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    age: "",
    sex: "",
    weight_kg: "",
    height_cm: "",
    blood_group: "",
    allergies: "",
    medications: "",
    surgeries: "",
    phone_number: "",
    preferred_language: "hi",
  });

  const supabase = createClient();

  const update = (key: string, val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from("profiles")
        .update({
          name: form.name,
          age: form.age ? parseInt(form.age) : null,
          sex: form.sex || null,
          weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : null,
          height_cm: form.height_cm ? parseFloat(form.height_cm) : null,
          blood_group: form.blood_group || null,
          allergies: form.allergies,
          medications: form.medications,
          surgeries: form.surgeries,
          phone_number: form.phone_number,
          preferred_language: form.preferred_language,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;
      window.location.href = "/";
    } catch (err) {
      console.error("Profile save error:", err);
      alert("Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-blue-50 via-white to-violet-50">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-6 animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent mb-3 shadow-lg shadow-primary/20">
            <Heart className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold">Set Up Your Profile</h1>
          <p className="text-sm text-muted mt-1">
            Step {step + 1} of {STEPS.length} — {STEPS[step].title}
          </p>
        </div>

        {/* Progress bar */}
        <div className="flex gap-2 mb-6">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${
                i <= step ? "bg-primary" : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        {/* Form card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8 animate-fade-in-up">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input id="onboard-name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Rajesh Kumar" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                  <input id="onboard-age" type="number" value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="45" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Sex</label>
                  <select id="onboard-sex" value={form.sex} onChange={(e) => update("sex", e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white">
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Weight (kg)</label>
                  <input id="onboard-weight" type="number" value={form.weight_kg} onChange={(e) => update("weight_kg", e.target.value)} placeholder="70" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Height (cm)</label>
                  <input id="onboard-height" type="number" value={form.height_cm} onChange={(e) => update("height_cm", e.target.value)} placeholder="175" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Blood Group</label>
                <select id="onboard-blood" value={form.blood_group} onChange={(e) => update("blood_group", e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white">
                  <option value="">Select</option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Known Allergies</label>
                <textarea id="onboard-allergies" value={form.allergies} onChange={(e) => update("allergies", e.target.value)} rows={2} placeholder="e.g., Penicillin, Peanuts — or type None" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Current Medications</label>
                <textarea id="onboard-medications" value={form.medications} onChange={(e) => update("medications", e.target.value)} rows={2} placeholder="e.g., Metformin 500mg — or type None" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Past Surgeries</label>
                <textarea id="onboard-surgeries" value={form.surgeries} onChange={(e) => update("surgeries", e.target.value)} rows={2} placeholder="e.g., Appendectomy 2019 — or type None" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                <input id="onboard-phone" type="tel" value={form.phone_number} onChange={(e) => update("phone_number", e.target.value)} placeholder="+91 98765 43210" className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Preferred Language</label>
                <div className="grid grid-cols-3 gap-3">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => update("preferred_language", lang.code)}
                      className={`py-3 rounded-xl text-sm font-medium border transition ${
                        form.preferred_language === lang.code
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-slate-100">
            {step > 0 ? (
              <button
                onClick={() => setStep((s) => s - 1)}
                className="flex items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground transition"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < STEPS.length - 1 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition"
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Complete <Check className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
