"use client";

import { useState } from "react";
import Link from "next/link";
import { MODULES_DATA } from "@/lib/modulesData";
import ModuleVisuals from "@/components/ModuleVisuals";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Lightbulb,
  Wrench,
  Eye,
  BookOpenCheck,
  Calculator,
  AlertOctagon,
  MessageSquareText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function ModulPage() {
  const [activeId, setActiveId] = useState(MODULES_DATA[0].id);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    example: false,
    pitfalls: false,
    viva: false,
  });

  const activeModule = MODULES_DATA.find((m) => m.id === activeId) || MODULES_DATA[0];
  const currentIndex = MODULES_DATA.findIndex((m) => m.id === activeId);
  const nextModule = MODULES_DATA[currentIndex + 1];

  const toggleComplete = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSection = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectModule = (id: string) => {
    setActiveId(id);
    setOpenSections({ example: false, pitfalls: false, viva: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const layers = [
    "Lapisan A: Memahami",
    "Lapisan B: Mereka Bentuk",
    "Lapisan C: Menilai & FYP",
  ] as const;

  return (
    <div className="engineering-grid min-h-[calc(100vh-3.5rem)] py-6 px-4 sm:px-6">
      <div className="mx-auto grid max-w-[1440px] gap-6 lg:grid-cols-[310px_1fr]">
        {/* Sidebar Module List */}
        <aside className="h-fit rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm lg:sticky lg:top-20">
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
                        onClick={() => handleSelectModule(m.id)}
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
        <article className="space-y-6 rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm sm:p-8">
          {/* Header */}
          <div className="border-b border-slate-100 pb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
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

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {activeModule.title}
            </h1>

            <div className="mt-4 rounded-xl border-l-4 border-blue-600 bg-blue-50/60 p-4">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-blue-700">
                Persoalan Teras
              </span>
              <p className="mt-1 text-sm font-semibold italic text-slate-800">
                “{activeModule.keyQuestion}”
              </p>
            </div>
          </div>

          {/* 1. Fenomena Pembuka (See) */}
          <section className="rounded-2xl border border-sky-200/80 bg-sky-50/40 p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold text-sky-900">
              <Eye className="h-4 w-4 text-sky-600" />
              1. Fenomena Pembuka (See)
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {activeModule.openingPhenomenon}
            </p>
          </section>

          {/* Interactive Visual Widget (1 Modul, 1 Widget) */}
          <ModuleVisuals moduleId={activeModule.id} />

          {/* 2. Huraian Fizik Mendalam (Explain) */}
          <section>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <BookOpenCheck className="h-4 w-4 text-blue-600" />
              2. Huraian Fizik Mendalam (Explain)
            </h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
              {activeModule.physicsExplanation.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="mt-5">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Compass className="h-3.5 w-3.5 text-blue-600" />
                Ringkasan Konsep Kunci
              </h3>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {activeModule.concepts.map((c, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-700 ring-1 ring-slate-200/70"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Persamaan Teras */}
          <section>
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
          </section>

          {/* Collapsible Cards (Supaya halaman tidak terlalu padat teks) */}
          <div className="space-y-3">
            {/* 3. Contoh Pengiraan (Collapsible) */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70">
              <button
                onClick={() => toggleSection("example")}
                className="flex w-full items-center justify-between p-4 text-left transition hover:bg-slate-100/70"
              >
                <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Calculator className="h-4 w-4 text-blue-600" />
                  3. Contoh Pengiraan: {activeModule.workedExample.title}
                </span>
                {openSections.example ? (
                  <ChevronUp className="h-4 w-4 text-slate-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-500" />
                )}
              </button>
              {openSections.example && (
                <div className="border-t border-slate-200/80 p-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-xl bg-white p-3.5 ring-1 ring-slate-200/80">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Data Diberi
                      </span>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {activeModule.workedExample.given.map((g, i) => (
                          <li key={i}>• {g}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl bg-white p-3.5 ring-1 ring-slate-200/80">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Langkah Penyelesaian
                      </span>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {activeModule.workedExample.steps.map((s, i) => (
                          <li key={i} className="leading-relaxed">
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="mt-3 rounded-xl bg-blue-600/10 px-4 py-2.5 text-xs font-bold text-blue-900 ring-1 ring-blue-200">
                    Keputusan: {activeModule.workedExample.result}
                  </div>
                </div>
              )}
            </section>

            {/* 4. Kesalahan Lazim (Collapsible) */}
            <section className="overflow-hidden rounded-2xl border border-amber-200 bg-amber-50/40">
              <button
                onClick={() => toggleSection("pitfalls")}
                className="flex w-full items-center justify-between p-4 text-left transition hover:bg-amber-50"
              >
                <span className="flex items-center gap-2 text-sm font-bold text-amber-900">
                  <AlertOctagon className="h-4 w-4 text-amber-600" />
                  4. Kesalahan Lazim Pelajar FYP (Klik untuk semak)
                </span>
                {openSections.pitfalls ? (
                  <ChevronUp className="h-4 w-4 text-amber-700" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-amber-700" />
                )}
              </button>
              {openSections.pitfalls && (
                <div className="border-t border-amber-200/70 p-4">
                  <ul className="space-y-2 text-xs leading-relaxed text-amber-950/90">
                    {activeModule.commonPitfalls.map((p, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* 5. Soalan Refleksi & Viva (Collapsible) */}
            <section className="overflow-hidden rounded-2xl border border-indigo-200/80 bg-indigo-50/30">
              <button
                onClick={() => toggleSection("viva")}
                className="flex w-full items-center justify-between p-4 text-left transition hover:bg-indigo-50/70"
              >
                <span className="flex items-center gap-2 text-sm font-bold text-indigo-950">
                  <MessageSquareText className="h-4 w-4 text-indigo-600" />
                  5. Soalan Refleksi & Persediaan Viva (Klik untuk lihat panduan jawapan)
                </span>
                {openSections.viva ? (
                  <ChevronUp className="h-4 w-4 text-indigo-700" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-indigo-700" />
                )}
              </button>
              {openSections.viva && (
                <div className="space-y-3 border-t border-indigo-200/70 p-4">
                  {activeModule.vivaQuestions.map((vq, idx) => (
                    <div key={idx} className="rounded-xl bg-white p-4 ring-1 ring-slate-200/70">
                      <p className="text-xs font-bold text-slate-900">S: {vq.question}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        <span className="font-semibold text-indigo-700">Panduan Jawapan:</span>{" "}
                        {vq.guidance}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Activity & FYP Bridge */}
          <section className="grid gap-4 sm:grid-cols-2">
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
          </section>

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <Link
              href={activeModule.ctaLink}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              {activeModule.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            {nextModule && (
              <button
                onClick={() => handleSelectModule(nextModule.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Seterusnya: {nextModule.code} — {nextModule.title}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
