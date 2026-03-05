"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

type DetectionSummary = {
  id: number;
  image_url: string;
  diseases: string[];
  created_at: string;
};

type AdviceEntry = {
  source: string;
  advice: string;
};

type DetectionDetail = DetectionSummary & {
  detections: {
    disease: string;
    confidence: number;
    box: number[];
  }[];
  advice: Record<string, AdviceEntry>;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function DashboardPage() {
  const [history, setHistory] = useState<DetectionSummary[]>([]);
  const [selected, setSelected] = useState<DetectionDetail | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/history`);
        if (!res.ok) {
          throw new Error("Failed to load history");
        }
        const data: DetectionSummary[] = await res.json();
        setHistory(data);
        if (data.length > 0) {
          void handleSelect(data[0].id);
        }
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error ? err.message : "Unable to load history.",
        );
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchHistory();
  }, []);

  const handleSelect = async (id: number) => {
    setLoadingDetail(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/history/${id}`);
      if (!res.ok) {
        throw new Error("Failed to load detection details");
      }
      const data: DetectionDetail = await res.json();
      setSelected(data);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load detection details.",
      );
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleDownloadReport = () => {
    if (!selected) return;

    const lines: string[] = [];
    lines.push("Plant Doctor AI - Diagnostic Report");
    lines.push(`ID: ${selected.id}`);
    lines.push(
      `Date: ${new Date(selected.created_at).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })}`,
    );
    lines.push("");
    lines.push(
      `Detected diseases: ${
        selected.diseases.length > 0
          ? selected.diseases.join(", ")
          : "Healthy / none"
      }`,
    );
    lines.push("");

    lines.push("Detailed advice:");
    Object.entries(selected.advice ?? {}).forEach(([disease, value]) => {
      lines.push(`- ${disease} (${value.source}):`);
      lines.push(value.advice);
      lines.push("");
    });

    const file = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = `plant-doctor-report-${selected.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 flex">
      {/* History sidebar */}
      <aside className="w-80 border-r border-slate-800 bg-slate-900/60 backdrop-blur p-4 flex flex-col">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              Plant Doctor AI
            </h1>
            <p className="text-xs text-slate-400">Scan history</p>
          </div>
          <Link
            href="/diagnose"
            className="inline-flex items-center rounded-full bg-emerald-500 px-3 py-1.5 text-[11px] font-semibold text-emerald-950 shadow-sm hover:bg-emerald-400 transition"
          >
            New scan
          </Link>
        </div>

        {loadingHistory ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-14 rounded-lg bg-slate-800/60 animate-pulse"
              />
            ))}
          </div>
        ) : history.length === 0 ? (
          <p className="text-sm text-slate-400">
            No scans yet. Run your first diagnosis from the diagnose page.
          </p>
        ) : (
          <ul className="space-y-2 overflow-y-auto">
            {history.map((item) => {
              const isActive = selected?.id === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition ${
                      isActive
                        ? "border-emerald-400 bg-emerald-500/10 text-emerald-100"
                        : "border-slate-800 hover:border-slate-700 hover:bg-slate-800/80"
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium">
                        #{item.id}{" "}
                        {item.diseases[0]
                          ? item.diseases[0]
                          : "Healthy / unknown"}
                      </span>
                      <span className="text-[10px] uppercase text-slate-400">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      {item.diseases.slice(1).join(", ") ||
                        "Tap to see full report"}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </aside>

      {/* Detail panel */}
      <section className="flex-1 p-6 flex flex-col gap-4">
        {error && (
          <div className="rounded-lg border border-red-500/60 bg-red-500/10 px-4 py-3 text-sm text-red-100">
            {error}
          </div>
        )}

        {!selected && !loadingDetail && !loadingHistory && (
          <div className="flex-1 flex items-center justify-center text-sm text-slate-400">
            Select a scan from the left to see its details.
          </div>
        )}

        {loadingDetail && (
          <div className="space-y-4">
            <div className="h-6 w-48 bg-slate-800/60 rounded animate-pulse" />
            <div className="h-64 w-full bg-slate-900/70 rounded-xl animate-pulse" />
            <div className="h-32 w-full bg-slate-900/70 rounded-xl animate-pulse" />
          </div>
        )}

        {selected && !loadingDetail && (
          <div className="space-y-6">
            <header className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide">
                  Scan #{selected.id}
                </p>
                <h2 className="text-2xl font-semibold mt-1">
                  {selected.diseases.length
                    ? selected.diseases.join(", ")
                    : "Healthy / none detected"}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  {new Date(selected.created_at).toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex items-center rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 shadow-sm hover:bg-emerald-400 transition"
              >
                Download report
              </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl overflow-hidden">
                <div className="border-b border-slate-800 px-4 py-2 text-xs uppercase tracking-wide text-slate-400">
                  Leaf image
                </div>
                <div className="p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${API_BASE_URL}${selected.image_url}`}
                    alt="Diagnosed plant leaf"
                    className="w-full rounded-lg object-cover max-h-80"
                  />
                </div>
              </div>

              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-semibold text-slate-100">
                  Detection details
                </h3>
                {selected.detections.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No disease detected. Your plant looks healthy!
                  </p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {selected.detections.map((d, idx) => (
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
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-100 mb-2">
                AI treatment &amp; prevention plan
              </h3>
              {Object.keys(selected.advice ?? {}).length === 0 ? (
                <p className="text-sm text-slate-400">
                  No AI advice recorded for this scan.
                </p>
              ) : (
                <div className="space-y-4 text-sm text-slate-200">
                  {Object.entries(selected.advice).map(([disease, value]) => (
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
      </section>
    </main>
  );
}
