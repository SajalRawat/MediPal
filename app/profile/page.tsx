"use client";

import { useState } from "react";
import { User, Save, Loader2 } from "lucide-react";

export default function ProfilePage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "Rajesh Kumar",
    age: "45",
    sex: "male",
    weight_kg: "72",
    height_cm: "170",
    blood_group: "B+",
    allergies: "None",
    medications: "Metformin 500mg",
    surgeries: "None",
    phone_number: "+91 98765 43210",
    preferred_language: "hi",
  });

  const update = (key: string, val: string) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const handleSave = async () => {
    setLoading(true);
    // TODO: Save to Supabase profiles table
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
  };

  return (
    <div className="px-4 py-6 lg:px-8 lg:py-8 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <User className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">My Profile</h1>
          <p className="text-sm text-muted">Manage your health information</p>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border p-6 lg:p-8 space-y-6">
        {/* Basic Info */}
        <div>
          <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-4">
            Basic Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input value={form.name} onChange={(e) => update("name", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Age</label>
              <input type="number" value={form.age} onChange={(e) => update("age", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Sex</label>
              <select value={form.sex} onChange={(e) => update("sex", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary">
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Body Metrics */}
        <div>
          <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-4">
            Body Metrics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Weight (kg)</label>
              <input type="number" value={form.weight_kg} onChange={(e) => update("weight_kg", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Height (cm)</label>
              <input type="number" value={form.height_cm} onChange={(e) => update("height_cm", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Blood Group</label>
              <select value={form.blood_group} onChange={(e) => update("blood_group", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary">
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Medical History */}
        <div>
          <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-4">
            Medical History
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Allergies</label>
              <textarea value={form.allergies} onChange={(e) => update("allergies", e.target.value)} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Current Medications</label>
              <textarea value={form.medications} onChange={(e) => update("medications", e.target.value)} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Past Surgeries</label>
              <textarea value={form.surgeries} onChange={(e) => update("surgeries", e.target.value)} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none" />
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div>
          <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-4">
            Preferences
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input type="tel" value={form.phone_number} onChange={(e) => update("phone_number", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Language</label>
              <select value={form.preferred_language} onChange={(e) => update("preferred_language", e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface-hover text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary">
                <option value="hi">हिंदी (Hindi)</option>
                <option value="en">English</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>
          </div>
        </div>

        <button
          id="save-profile"
          onClick={handleSave}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-dark disabled:opacity-50 transition"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </button>
      </div>
    </div>
  );
}
