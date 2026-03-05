"use client";

import React, { useEffect, useState } from "react";

type AdviceEntry = {
  source: string;
  advice: string;
};

type AnalyzeResponse = {
  id: number;
  image_url: string;
  diseases: string[];
  detections: {
    disease: string;
    confidence: number;
    box: number[];
  }[];
  advice: Record<string, AdviceEntry>;
  created_at: string;
};

type DetectionSummary = {
  id: number;
  image_url: string;
  diseases: string[];
  created_at: string;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function DiagnosePage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<DetectionSummary[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/history`);
        if (!res.ok) return;
        const data: DetectionSummary[] = await res.json();
        setHistory(data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchHistory();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
      setError(null);
    }
  };

  const analyzeImage = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE_URL}/analyze`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        throw new Error("Analysis failed. Please try again.");
      }
      const data: AnalyzeResponse = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Unexpected error while analyzing the image.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!result) return;

    const lines: string[] = [];
    lines.push("Plant Doctor AI - Diagnostic Report");
    lines.push(`ID: ${result.id}`);
    lines.push(
      `Date: ${new Date(result.created_at).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })}`,
    );
    lines.push("");
    lines.push(
      `Detected diseases: ${
        result.diseases.length > 0
          ? result.diseases.join(", ")
          : "Healthy / none"
      }`,
    );
    lines.push("");

    lines.push("Detailed advice:");
    Object.entries(result.advice ?? {}).forEach(([disease, value]) => {
      lines.push(`- ${disease} (${value.source}):`);
      lines.push(value.advice);
      lines.push("");
    });

    const fileBlob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(fileBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `plant-doctor-report-${result.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex flex-col md:flex-row">
      <section className="flex-1 px-6 py-8 md:px-10 md:py-10 flex flex-col gap-6">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Diagnose a new leaf
            </h1>
            <p className="text-xs md:text-sm text-slate-400 mt-1">
              Upload a photo of a diseased leaf to run YOLO detection and
              Gemini-powered treatment recommendations.
            </p>
          </div>
          <a
            href="/dashboard"
            className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/60 px-4 py-2 text-xs font-semibold text-slate-100 hover:border-emerald-400 hover:text-emerald-200 transition"
          >
            View history
          </a>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)] gap-8 items-start">
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
              <div className="text-xs font-medium text-slate-300 uppercase tracking-wide">
                Upload leaf photo
              </div>
              <label className="block border-2 border-dashed border-slate-700 hover:border-emerald-400 rounded-xl p-6 text-center cursor-pointer transition">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    Drop an image here or click to browse
                  </p>
                  <p className="text-xs text-slate-400">
                    JPG, PNG up to ~10MB. Focus on the affected leaf area.
                  </p>
                </div>
              </label>

              {preview && (
                <div className="mt-3 rounded-xl overflow-hidden border border-slate-800 bg-slate-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full max-h-72 object-cover"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={analyzeImage}
                disabled={!file || loading}
                className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-emerald-950 shadow-md shadow-emerald-500/30 hover:bg-emerald-400 disabled:bg-slate-700 disabled:text-slate-300 disabled:shadow-none transition"
              >
                {loading ? "Analyzing leaf image..." : "Run diagnosis"}
              </button>

              {error && (
                <p className="mt-2 text-xs text-red-400 bg-red-500/10 border border-red-500/40 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {!result && !loading && (
              <div className="h-56 rounded-2xl border border-dashed border-slate-800 bg-slate-900/50 flex items-center justify-center text-sm text-slate-400">
                The diagnosis report will appear here after you upload an image.
              </div>
            )}

            {loading && (
              <div className="space-y-4">
                <div className="h-5 w-40 bg-slate-800/70 rounded animate-pulse" />
                <div className="h-32 w-full bg-slate-900/70 rounded-2xl animate-pulse" />
                <div className="h-16 w-full bg-slate-900/70 rounded-2xl animate-pulse" />
              </div>
            )}

            {result && !loading && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide">
                      Diagnosis
                    </p>
                    <h2 className="text-xl font-semibold mt-1">
                      {result.diseases.length
                        ? result.diseases.join(", ")
                        : "Healthy / none detected"}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(result.created_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadReport}
                    className="inline-flex items-center rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 shadow-sm hover:bg-emerald-400 transition"
                  >
                    Download report
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-100">
                    Detection summary
                  </h3>
                  {result.detections.length === 0 ? (
                    <p className="text-sm text-slate-400">
                      No disease detected. Your plant looks healthy!
                    </p>
                  ) : (
                    <ul className="space-y-2 text-sm">
                      {result.detections.map((d, idx) => (
                        <li
                          key={`${d.disease}-${idx}`}
                          className="flex items-center justify-between rounded-lg bg-slate-800/70 px-3 py-2"
                        >
                          <span className="font-medium">{d.disease}</span>
                          <span className="text-xs text-slate-300">
                            {d.confidence.toFixed
                              ? d.confidence.toFixed(1)
                              : Number(d.confidence).toFixed(1)}
                            % confidence
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-100">
                    AI treatment &amp; prevention plan
                  </h3>
                  {Object.keys(result.advice ?? {}).length === 0 ? (
                    <p className="text-sm text-slate-400">
                      No AI advice recorded for this scan.
                    </p>
                  ) : (
                    <div className="space-y-4 text-sm text-slate-200">
                      {Object.entries(result.advice).map(([disease, value]) => (
                        <div key={disease}>
                          <p className="font-semibold text-emerald-300">
                            {disease}{" "}
                            <span className="ml-2 text-[10px] uppercase tracking-wide text-slate-400">
                              {value.source === "cache"
                                ? "From knowledge base"
                                : value.source === "gemini"
                                ? "New Gemini analysis"
                                : "Generated"}
                            </span>
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-slate-200/90">
                            {value.advice}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <aside className="w-full md:w-72 border-t md:border-t-0 md:border-l border-slate-800 bg-slate-950/80 px-5 py-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-400 tracking-wide">
              Recent scans
            </p>
            <p className="text-[11px] text-slate-500">
              Synced from your local history database.
            </p>
          </div>
          <a
            href="/dashboard"
            className="text-[11px] font-medium text-emerald-300 hover:text-emerald-200"
          >
            Open all
          </a>
        </div>

        {loadingHistory ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 rounded-lg bg-slate-900/70 animate-pulse"
              />
            ))}
          </div>
        ) : history.length === 0 ? (
          <p className="text-xs text-slate-500">
            No scans recorded yet. Your first diagnosis will appear here.
          </p>
        ) : (
          <ul className="space-y-2 text-xs">
            {history.map((item) => (
              <li
                key={item.id}
                className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2"
              >
                <p className="font-medium text-slate-100">
                  #{item.id}{" "}
                  {item.diseases[0] ? item.diseases[0] : "Healthy / unknown"}
                </p>
                <p className="text-[10px] text-slate-400">
                  {new Date(item.created_at).toLocaleString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </main>
  );
}
