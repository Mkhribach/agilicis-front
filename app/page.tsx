"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex items-center justify-center px-6">
      <div className="max-w-5xl w-full flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-6">
          <p className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200">
            Real-time crop diagnostics · YOLO + Gemini
          </p>

          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
            Plant Doctor AI
          </h1>

          <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-xl">
            Upload a photo of a diseased leaf and get instant, agronomist‑grade
            diagnostics powered by a custom YOLO model and Gemini. Every scan is
            stored so you can track issues over time.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/diagnose"
              className="inline-flex items-center rounded-full bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-emerald-950 shadow-lg shadow-emerald-500/30 hover:bg-emerald-400 transition"
            >
              Start a new diagnosis
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center rounded-full border border-slate-700 px-6 py-2.5 text-sm font-semibold text-slate-100 hover:border-emerald-400 hover:text-emerald-200 transition"
            >
              View history &amp; reports
            </Link>
          </div>

          <div className="flex flex-wrap gap-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              YOLOv8/v11 leaf detection
            </span>
            <span>Gemini 1.5 Flash agronomy guidance</span>
            <span>SQLite history &amp; treatment knowledge base</span>
          </div>
        </div>

        <div className="flex-1 w-full max-w-md">
          <div className="relative rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 via-slate-900 to-slate-950 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold">Live preview</span>
              <span className="rounded-full border border-emerald-500/40 px-2 py-0.5 text-[10px] uppercase tracking-wide text-emerald-200">
                Healthy · Warning · Critical
              </span>
            </div>
            <div className="h-40 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-center justify-center text-xs text-slate-500">
              Drop a leaf photo on the diagnose page to see AI insights here.
            </div>
            <p className="mt-4 text-[11px] text-slate-400 leading-relaxed">
              The model runs entirely on your backend. We only store predictions
              and treatment plans in your local database so you can review,
              export, and compare scans over time.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}