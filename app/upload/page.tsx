"use client";

import { useState, useCallback } from "react";
import { Upload, FileText, X, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f && (f.type === "application/pdf" || f.type.startsWith("image/"))) {
      setFile(f);
      setError(null);
    } else {
      setError("Please upload a PDF or image file.");
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      // TODO: Upload to Supabase Storage, then call /api/upload-report
      const formData = new FormData();
      formData.append("report", file);

      const res = await fetch("/api/upload-report", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      const data = await res.json();
      // Redirect to the report view
      window.location.href = `/report/${data.reportId || "demo-1"}`;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
      setUploading(false);
    }
  };

  return (
    <div className="px-4 py-6 lg:px-8 lg:py-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl lg:text-3xl font-bold">Upload Medical Report</h1>
        <p className="text-sm text-muted mt-1">
          Upload a PDF or photo of your blood test, diagnostic report, or lab results
        </p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300",
          dragOver
            ? "border-primary bg-primary/5 scale-[1.01]"
            : "border-border hover:border-primary/40 hover:bg-surface-hover",
          file && "border-success bg-success/5"
        )}
      >
        {!file ? (
          <div className="animate-fade-in-up">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Upload className="w-7 h-7 text-primary" />
            </div>
            <p className="text-lg font-semibold mb-1">
              Drag & drop your report here
            </p>
            <p className="text-sm text-muted mb-4">or click to browse files</p>
            <label
              htmlFor="file-input"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-white font-semibold text-sm cursor-pointer hover:bg-primary-dark transition"
            >
              <FileText className="w-4 h-4" />
              Choose File
            </label>
            <input
              id="file-input"
              type="file"
              accept=".pdf,image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <p className="text-xs text-muted mt-4">Supported: PDF, JPG, PNG</p>
          </div>
        ) : (
          <div className="animate-fade-in-up">
            <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" />
            <p className="text-lg font-semibold text-success mb-1">
              File Ready
            </p>
            <div className="flex items-center justify-center gap-3 text-sm text-muted">
              <FileText className="w-4 h-4" />
              <span className="truncate max-w-[200px]">{file.name}</span>
              <span>({(file.size / 1024).toFixed(0)} KB)</span>
              <button
                onClick={() => setFile(null)}
                className="p-1 rounded-full hover:bg-slate-200 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="mt-4 flex items-center gap-2 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm animate-fade-in-up">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Upload button */}
      {file && (
        <button
          id="upload-submit"
          onClick={handleUpload}
          disabled={uploading}
          className="mt-6 w-full py-4 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-semibold text-base hover:opacity-90 disabled:opacity-50 transition flex items-center justify-center gap-2 animate-fade-in-up"
        >
          {uploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing your report with AI...
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              Analyze Report
            </>
          )}
        </button>
      )}

      {/* Info cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 stagger-children">
        {[
          { emoji: "🔒", title: "Private & Secure", desc: "Your reports are encrypted and only you can access them" },
          { emoji: "🤖", title: "AI-Powered", desc: "Our AI reads your report and explains each parameter in simple language" },
          { emoji: "🗣️", title: "Hindi Support", desc: "Get your results explained in Hindi with text-to-speech" },
        ].map((card) => (
          <div key={card.title} className="bg-surface rounded-xl border border-border p-4 text-center">
            <span className="text-2xl mb-2 block">{card.emoji}</span>
            <h3 className="text-sm font-semibold mb-1">{card.title}</h3>
            <p className="text-xs text-muted">{card.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
