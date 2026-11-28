"use client";

import { useMemo, useState } from "react";
import {
  FAN_PRESETS,
  computeVirtualLabReading,
  generateFanCurve,
} from "@/lib/fanPhysics";
import DuctLabCanvas3D from "@/components/DuctLabCanvas3D";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { PlusCircle, Trash2, Download, Activity, Info, AlertTriangle, CheckCircle2 } from "lucide-react";

interface LabRecord {
  id: number;
  damperOpenPct: number;
  flowM3s: number;
  staticPressurePa: number;
  bemtPressurePa: number;
  electricalPowerW: number;
  errorPct: number;
  zone: string;
}

export default function MakmalPage() {
  const [rpm, setRpm] = useState(1450);
  const [damperOpenPct, setDamperOpenPct] = useState(70);
  const [tipClearanceMm, setTipClearanceMm] = useState(2.5);
  const [includeNoise, setIncludeNoise] = useState(true);
  const [records, setRecords] = useState<LabRecord[]>([]);

  const params = useMemo(
    () => ({
      ...FAN_PRESETS["HVAC Duct 400mm"],
      rpm,
      tipClearanceMm,
    }),
    [rpm, tipClearanceMm]
  );

  const curveData = useMemo(
    () => generateFanCurve(params, damperOpenPct),
    [params, damperOpenPct]
  );

  const liveReading = useMemo(
    () => computeVirtualLabReading(params, damperOpenPct, includeNoise),
    [params, damperOpenPct, includeNoise]
  );

  const recordPoint = () => {
    setRecords((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        damperOpenPct: liveReading.damperOpenPct,
        flowM3s: liveReading.flowM3s,
        staticPressurePa: liveReading.staticPressurePa,
        bemtPressurePa: liveReading.bemtPressurePa,
        electricalPowerW: liveReading.electricalPowerW,
        errorPct: liveReading.errorPct,
        zone:
          liveReading.zoneStatus === "STALL"
            ? "Stall"
            : liveReading.zoneStatus === "FREE_DELIVERY"
            ? "Free Delivery"
            : "Stabil (BEP)",
      },
    ]);
  };

  const exportLabCSV = () => {
    const header =
      "Bil,Bukaan_Damper(%),Aliran_Q(m3/s),Tekanan_Eksperimen_Maya(Pa),Ramalan_BEMT(Pa),Kuasa_Elektrik(W),Ralat(%),Zon_Operasi\n";
    const rows = records
      .map(
        (r) =>
          `${r.id},${r.damperOpenPct},${r.flowM3s},${r.staticPressurePa},${r.bemtPressurePa},${r.electricalPowerW},${r.errorPct},${r.zone}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `data-makmal-maya-hvac-400mm-${rpm}rpm.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="engineering-grid min-h-[calc(100vh-3.5rem)] py-5 px-4 sm:px-6">
      <div className="mx-auto max-w-[1520px] space-y-5">
        {/* Panduan Ringkas Pelajar (Objektif & Prosedur) */}
        <div className="rounded-2xl border border-blue-200/80 bg-white/95 p-4 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div className="text-xs leading-relaxed text-slate-600">
                <span className="font-bold text-slate-900">Objektif &amp; Prosedur Makmal Maya (ISO 5801): </span>
                Geometri bilah kipas 400 mm dikunci tetap seperti kipas fizikal sebenar. Laraskan{" "}
                <strong>Bukaan Damper</strong> secara berperingkat (contoh: 15%, 30%, 50%, 70%, 85%, 100%) dan klik{" "}
                <strong>“Rekod Titik Data Ini”</strong> untuk membina lengkung prestasi serta menganalisis peratusan ralat antara teori{" "}
                <strong>BEMT (1D)</strong> dengan <strong>Makmal Maya (Realistik)</strong>.
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
          {/* Left Lab Control Panel */}
          <aside className="space-y-4 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm">
            <div className="border-b border-slate-100 pb-3">
              <span className="inline-block rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                MAKMAL MAYA VALIDASI
              </span>
              <h1 className="mt-1 text-base font-extrabold text-slate-900">
                Rig Ujian Duktus 400 mm
              </h1>
              <p className="text-[11px] text-slate-500">
                Ujian sapuan damper untuk validasi model BEMT &amp; persediaan analisis ralat CFD.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-600">Bukaan Damper:</span>
                  <span className="font-bold text-blue-700">{damperOpenPct}% Terbuka</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  step={5}
                  value={damperOpenPct}
                  onChange={(e) => setDamperOpenPct(Number(e.target.value))}
                  className="eng-slider mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-600">Kelajuan Motor (RPM):</span>
                  <span className="font-bold text-slate-900">{rpm} rpm</span>
                </div>
                <input
                  type="range"
                  min={900}
                  max={2000}
                  step={50}
                  value={rpm}
                  onChange={(e) => setRpm(Number(e.target.value))}
                  className="eng-slider mt-1"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-600">Kelegaan Hujung (Tip Clearance):</span>
                  <span className="font-bold text-slate-900">{tipClearanceMm.toFixed(1)} mm</span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={8.0}
                  step={0.5}
                  value={tipClearanceMm}
                  onChange={(e) => setTipClearanceMm(Number(e.target.value))}
                  className="eng-slider mt-1"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-50 p-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={includeNoise}
                  onChange={(e) => setIncludeNoise(e.target.checked)}
                  className="h-3.5 w-3.5 accent-blue-600"
                />
                Suntik Hingar Sensor Realistik (±1.7%)
              </label>
            </div>

            {/* Digital Meter Readout */}
            <div className="rounded-xl bg-slate-900 p-3.5 text-white">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                <Activity className="h-3.5 w-3.5" />
                Bacaan Sensor Semasa
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <span className="block text-[10px] text-slate-400">Aliran (Q)</span>
                  <span className="font-mono text-sm font-bold">{liveReading.flowM3s} m³/s</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">Tekanan Statik</span>
                  <span className="font-mono text-sm font-bold text-blue-300">
                    {liveReading.staticPressurePa} Pa
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">Kuasa Elektrik</span>
                  <span className="font-mono text-sm font-bold">{liveReading.electricalPowerW} W</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">Ralat vs BEMT</span>
                  <span className="font-mono text-sm font-bold text-amber-300">
                    {liveReading.errorPct}%
                  </span>
                </div>
              </div>
            </div>

            {/* Tafsiran Fizik Masa Nyata */}
            <div
              className={`rounded-xl border p-3 text-[11px] leading-relaxed ${
                liveReading.zoneStatus === "STALL"
                  ? "border-red-200 bg-red-50/70 text-red-900"
                  : liveReading.zoneStatus === "FREE_DELIVERY"
                  ? "border-blue-200 bg-blue-50/70 text-blue-900"
                  : "border-emerald-200 bg-emerald-50/70 text-emerald-900"
              }`}
            >
              <div className="mb-1 flex items-center gap-1.5 font-bold">
                {liveReading.zoneStatus === "STALL" ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                    <span>Zon Stall Dikesan!</span>
                  </>
                ) : liveReading.zoneStatus === "FREE_DELIVERY" ? (
                  <>
                    <Info className="h-3.5 w-3.5 text-blue-600" />
                    <span>Mendekati Free Delivery</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Zon Operasi Stabil (BEP)</span>
                  </>
                )}
              </div>
              <p>
                {liveReading.zoneStatus === "STALL"
                  ? "Rintangan damper terlalu tinggi menyekat aliran Q. Sudut serangan α melebihi 13.5° menyebabkan pemisahan aliran dan jurang ralat vs BEMT membesar."
                  : liveReading.zoneStatus === "FREE_DELIVERY"
                  ? "Damper terbuka luas (rintangan minimum). Aliran Q tinggi tetapi kenaikan tekanan statik ΔPs jatuh menghampiri 0 Pa."
                  : "Titik persilangan berada di sebelah kanan puncak tekanan. Aliran lancar, ralat (~8–12%) berpunca daripada kehilangan 3D tip clearance."}
              </p>
            </div>

            <button
              onClick={recordPoint}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
            >
              <PlusCircle className="h-4 w-4" />
              Rekod Titik Data Ini
            </button>
          </aside>

          {/* Right Workspace: 3D Duct Rig + Fan Curve Chart + Data Table */}
          <div className="space-y-5">
            <div className="grid gap-5 xl:grid-cols-2">
              {/* 3D Duct Rig */}
              <div className="h-[340px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-sm">
                <DuctLabCanvas3D
                  damperOpenPct={damperOpenPct}
                  rpm={rpm}
                  inStallZone={liveReading.inStallZone}
                />
              </div>

              {/* Fan Curve vs System Curve Chart */}
              <div className="flex h-[340px] flex-col rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-xs font-bold text-slate-900">
                    Perbandingan Fan Curve: BEMT (1D) vs Makmal Maya
                  </h2>
                  <span className="text-[11px] font-medium text-slate-500">
                    Damper {damperOpenPct}%
                  </span>
                </div>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={curveData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis
                        dataKey="flowM3s"
                        tick={{ fontSize: 11 }}
                        label={{ value: "Aliran Q (m³/s)", position: "insideBottom", offset: -2, fontSize: 11 }}
                      />
                      <YAxis
                        tick={{ fontSize: 11 }}
                        label={{ value: "ΔPs (Pa)", angle: -90, position: "insideLeft", fontSize: 11 }}
                      />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: "11px" }} />
                      <Line
                        type="monotone"
                        dataKey="bemtPressurePa"
                        name="Ramalan BEMT (Ideal)"
                        stroke="#2563EB"
                        strokeDasharray="5 5"
                        strokeWidth={2}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="virtualExpPressurePa"
                        name="Makmal Maya (Realistik)"
                        stroke="#059669"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="systemCurvePa"
                        name="System Curve"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Recorded Data Table */}
            <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-slate-900">
                  Jadual Data Eksperimen Maya ({records.length} Titik Direkod)
                </h2>
                <div className="flex items-center gap-2">
                  {records.length > 0 && (
                    <>
                      <button
                        onClick={() => setRecords([])}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Padam
                      </button>
                      <button
                        onClick={exportLabCSV}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Muat Turun CSV
                      </button>
                    </>
                  )}
                </div>
              </div>

              {records.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  Belum ada data direkod. Laraskan bukaan damper (contohnya 15%, 30%, 50%, 70%, 85%, 100%) dan klik{" "}
                  <strong>“Rekod Titik Data Ini”</strong>.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] text-slate-500">
                        <th className="py-2 pr-3">#</th>
                        <th className="py-2 pr-3">Damper (%)</th>
                        <th className="py-2 pr-3">Aliran Q (m³/s)</th>
                        <th className="py-2 pr-3">Eksperimen Maya (Pa)</th>
                        <th className="py-2 pr-3">Ramalan BEMT (Pa)</th>
                        <th className="py-2 pr-3">Kuasa (W)</th>
                        <th className="py-2 pr-3">Ralat (%)</th>
                        <th className="py-2">Zon Operasi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((r) => (
                        <tr key={r.id} className="border-b border-slate-100 text-slate-700">
                          <td className="py-2 pr-3 font-bold">{r.id}</td>
                          <td className="py-2 pr-3">{r.damperOpenPct}%</td>
                          <td className="py-2 pr-3 font-mono">{r.flowM3s}</td>
                          <td className="py-2 pr-3 font-mono font-semibold text-emerald-700">
                            {r.staticPressurePa}
                          </td>
                          <td className="py-2 pr-3 font-mono text-blue-700">{r.bemtPressurePa}</td>
                          <td className="py-2 pr-3 font-mono">{r.electricalPowerW}</td>
                          <td className="py-2 pr-3 font-mono font-semibold text-amber-700">
                            {r.errorPct}%
                          </td>
                          <td className="py-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                r.zone === "Stall"
                                  ? "bg-red-100 text-red-700"
                                  : r.zone === "Free Delivery"
                                  ? "bg-blue-100 text-blue-700"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {r.zone}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
