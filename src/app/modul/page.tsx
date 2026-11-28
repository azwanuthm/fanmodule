"use client";

import { useState } from "react";
import Link from "next/link";
import { MODULES_DATA } from "@/lib/modulesData";
import { ArrowRight, CheckCircle2, Compass, Lightbulb, Wrench } from "lucide-react";

export default function ModulPage() {
  const [activeId, setActiveId] = useState(MODULES_DATA[0].id);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  const activeModule = MODULES_DATA.find((m) => m.id === activeId) || MODULES_DATA[0];

  const toggleComplete = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const layers = [
    "Lapisan A: Memahami",
    "Lapisan B: Mereka Bentuk",
    "Lapisan C: Menilai & FYP",
  ] as const;

  return (
    <div className="engineering-grid min-h-[calc(100vh-3.5rem)] py-6 px-4 sm:px-6">
      <div className="mx-auto grid max-w-[1440px] gap-6 lg:grid-cols-[320px_1fr]">
        {/* Sidebar Module List */}
        <aside className="h-fit rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Peta Kurikulum FYP
            </h2>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
              {Object.values(completed).filter(Boolean).length}/9 Selesai
            </span>
          </div>

          <div className="space-y-4">
            {layers.map((layer) => (
              <div key={layer}>
                <h3 className="mb-1.5 text-[11px] font-bold text-slate-400">{layer}</h3>
                <div className="space-y-1">
                  {MODULES_DATA.filter((m) => m.layer === layer).map((m) => {
                    const isActive = m.id === activeId;
                    const isDone = !!completed[m.id];
                    return (
                      <button
                        key={m.id}
                        onClick={() => setActiveId(m.id)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                          isActive
                            ? "bg-blue-600 font-semibold text-white shadow-sm"
                            : "text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span className="truncate">
                          <span className="mr-1.5 font-bold opacity-80">{m.code}</span>
                          {m.title}
                        </span>
                        {isDone && (
                          <CheckCircle2
                            className={`h-3.5 w-3.5 shrink-0 ${
                              isActive ? "text-white" : "text-emerald-600"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Module Reader */}
        <article className="rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-200">
                {activeModule.code} • {activeModule.week}
              </span>
              <span className="text-xs font-medium text-slate-500">{activeModule.layer}</span>
            </div>
            <button
              onClick={() => toggleComplete(activeModule.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                completed[activeModule.id]
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {completed[activeModule.id] ? "Ditanda Selesai" : "Tanda Selesai"}
            </button>
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">{activeModule.title}</h1>

          {/* Key Question Callout */}
          <div className="mt-4 rounded-xl border-l-4 border-blue-600 bg-blue-50/60 p-4">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-700">
              Persoalan Teras
            </span>
            <p className="mt-1 text-sm font-semibold italic text-slate-800">
              “{activeModule.keyQuestion}”
            </p>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600">{activeModule.summary}</p>

          {/* Concepts */}
          <div className="mt-6">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Compass className="h-4 w-4 text-blue-600" />
              Konsep Utama
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {activeModule.concepts.map((c, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 ring-1 ring-slate-200/70"
                >
                  <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Equations */}
          <div className="mt-6">
            <h2 className="text-sm font-bold text-slate-900">Persamaan Minimum Diperlukan</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {activeModule.equations.map((eq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-white"
                >
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                    {eq.label}
                  </span>
                  <div className="mt-1.5 font-mono text-sm font-bold text-white">{eq.formula}</div>
                  <p className="mt-2 text-[11px] leading-relaxed text-slate-300">{eq.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Activity & FYP Bridge */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                <Wrench className="h-4 w-4 text-emerald-600" />
                Aktiviti Interaktif
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-900/80">
                {activeModule.activity}
              </p>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                <Lightbulb className="h-4 w-4 text-indigo-600" />
                Jambatan ke FYP (CAD & CFD)
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-indigo-900/80">
                {activeModule.fypBridge}
              </p>
            </div>
          </div>

          {/* Action CTA */}
          <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
            <Link
              href={activeModule.ctaLink}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              {activeModule.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
