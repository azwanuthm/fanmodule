"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Gauge,
  Zap,
  Sliders,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Info,
} from "lucide-react";

export default function LengkungTenagaPage() {
  // --- STATE BAHAGIAN 1: 3-LENGKUNG & JENIS KIPAS ---
  const [fanType, setFanType] = useState<"axial" | "centrifugal">("axial");
  const [flowQ1, setFlowQ1] = useState(1.0); // 0.15 .. 1.45 m3/s

  // --- STATE BAHAGIAN 2: KAWALAN ALIRAN HVAC (1.0 -> 0.65 m3/s) ---
  const [controlMode, setControlMode] = useState<"damper" | "vfd_fixed" | "vfd_vav">("vfd_fixed");

  // --- STATE BAHAGIAN 3: PETA VISUAL FEI (ASHRAE 90.1 / AMCA 208) ---
  const [feiFlowQ, setFeiFlowQ] = useState(1.0); // 0.20 .. 1.40 m3/s

  /* =========================================================
     FUNGSI FIZIK TEPAT BAHAGIAN 1 (KIPAS PAKSI VS EMPAR BI)
     ========================================================= */
  const getCurvesPart1 = (type: "axial" | "centrifugal", q: number) => {
    if (type === "axial") {
      // Kipas Paksi: Ada lekukan stall di Q < 0.55; Kuasa TERTINGGI di aliran rendah (overloading di stall!)
      let p = 0;
      if (q < 0.55) {
        p = 172 + 40 * Math.sin(((q - 0.18) / 0.37) * (Math.PI / 2));
      } else {
        const norm = (q - 0.55) / (1.5 - 0.55);
        p = Math.max(0, 212 - 212 * Math.pow(norm, 1.5));
      }
      // Kuasa kipas paksi (W): tinggi di shut-off/stall (~340 W), menurun ke ~280 W di BEP, ~180 W di free delivery
      const power = 345 - 95 * Math.pow(q / 1.5, 1.15) + (q < 0.5 ? 25 * (0.5 - q) : 0);
      const eff = Math.max(0, Math.min(82, 76 * Math.sin((q / 1.5) * Math.PI) * Math.pow(Math.max(0.05, q) / 1.0, 0.3)));
      return { p, power, eff };
    } else {
      // Kipas Empar Backward-Inclined: Lengkung tekanan licin; Kuasa memuncak di BEP lalu MENURUN (non-overloading)
      const p = Math.max(0, 245 - 245 * Math.pow(q / 1.5, 1.75));
      const power = 145 + 150 * Math.sin((q / 1.5) * Math.PI * 0.92);
      const eff = Math.max(0, Math.min(84, 80 * Math.sin((q / 1.5) * Math.PI) * Math.pow(Math.max(0.05, q) / 1.0, 0.25)));
      return { p, power, eff };
    }
  };

  const cur1 = getCurvesPart1(fanType, flowQ1);
  const isOverloadRisk = fanType === "axial" && flowQ1 < 0.55;

  const mapX1 = (q: number) => 38 + (q / 1.55) * 260;
  const mapY1P = (p: number) => 155 - (p / 270) * 135;
  const mapY1Pwr = (w: number) => 155 - (w / 420) * 135;
  const mapY1Eff = (e: number) => 155 - (e / 100) * 135;

  const path1P = Array.from({ length: 32 }, (_, i) => {
    const q = (i / 31) * 1.5;
    return `${i === 0 ? "M" : "L"} ${mapX1(q).toFixed(1)} ${mapY1P(getCurvesPart1(fanType, q).p).toFixed(1)}`;
  }).join(" ");

  const path1Pwr = Array.from({ length: 32 }, (_, i) => {
    const q = (i / 31) * 1.5;
    return `${i === 0 ? "M" : "L"} ${mapX1(q).toFixed(1)} ${mapY1Pwr(getCurvesPart1(fanType, q).power).toFixed(1)}`;
  }).join(" ");

  const path1Eff = Array.from({ length: 32 }, (_, i) => {
    const q = (i / 31) * 1.5;
    return `${i === 0 ? "M" : "L"} ${mapX1(q).toFixed(1)} ${mapY1Eff(getCurvesPart1(fanType, q).eff).toFixed(1)}`;
  }).join(" ");

  /* =========================================================
     FUNGSI FIZIK TEPAT BAHAGIAN 2 (KAWALAN ALIRAN HVAC)
     Sasaran: Turunkan aliran dari 1.00 m3/s kepada 0.65 m3/s
     ========================================================= */
  const mapX2 = (q: number) => 38 + (q / 1.55) * 260;
  const mapY2 = (p: number) => 155 - (p / 260) * 135;

  // Fan Curve skala mengikut RPM: P(q) = 240*r^2 - 80*q^2 (pada r=1, q=1 -> P=160 Pa)
  const buildScaledFanPath = (r: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 24; i++) {
      const q = (i / 24) * (1.5 * r);
      const p = Math.max(0, 240 * r * r - 80 * q * q);
      pts.push(`${pts.length === 0 ? "M" : "L"} ${mapX2(q).toFixed(1)} ${mapY2(p).toFixed(1)}`);
    }
    return pts.join(" ");
  };

  // System Curve Asal (Fixed System): P = 160 * Q^2
  const sysFixedPath = Array.from({ length: 24 }, (_, i) => {
    const q = (i / 23) * 1.25;
    const p = 160 * q * q;
    if (p > 255) return "";
    return `${i === 0 ? "M" : "L"} ${mapX2(q).toFixed(1)} ${mapY2(p).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(" ");

  // System Curve Damper Tertutup (melalui 0.65 m3/s, 206 Pa -> K = 488)
  const sysDamperPath = Array.from({ length: 20 }, (_, i) => {
    const q = (i / 19) * 0.72;
    const p = 488 * q * q;
    if (p > 255) return "";
    return `${i === 0 ? "M" : "L"} ${mapX2(q).toFixed(1)} ${mapY2(p).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(" ");

  // System Curve VAV (Ada tekanan statik minimum 80 Pa + rintangan saluran) -> melalui (0.65, 114 Pa)
  const sysVavPath = Array.from({ length: 22 }, (_, i) => {
    const q = (i / 21) * 1.15;
    const p = 80 + 80 * q * q;
    if (p > 255) return "";
    return `${i === 0 ? "M" : "L"} ${mapX2(q).toFixed(1)} ${mapY2(p).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(" ");

  const controlDetails = {
    damper: {
      title: "Kaedah A: Tutup Damper Sahaja (RPM Kekal 1450)",
      rpm: 1450,
      q: 0.65,
      p: 206,
      powerW: 305,
      savingPct: 0,
      color: "#DC2626",
      badge: "Membazir Tenaga & Hampir Stall",
      desc: "Motor terus berpusing pada kelajuan penuh 1450 RPM sambil damper mencekik aliran udara (ibarat memandu kereta dengan menekan minyak penuh sambil menekan brek). Tekanan melonjak ke 206 Pa dan kuasa motor kekal tinggi (~305 W).",
    },
    vfd_fixed: {
      title: "Kaedah B: VFD + Sistem Tetap (Fixed System)",
      rpm: 943,
      q: 0.65,
      p: 68,
      powerW: 77,
      savingPct: 75,
      color: "#059669",
      badge: "Penjimatan Maksimum (-75% Kuasa)",
      desc: "Damper kekal terbuka luas; VFD memperlahankan motor kepada 943 RPM (65%). Titik operasi meluncur turun mengikut lengkung sistem asal. Mengikut Fan Laws (P ∝ N³), kuasa elektrik menjunam daripada 280 W kepada hanya ~77 W!",
    },
    vfd_vav: {
      title: "Kaedah C: VFD + Sistem Berubah (Bangunan VAV)",
      rpm: 1125,
      q: 0.65,
      p: 114,
      powerW: 132,
      savingPct: 57,
      color: "#2563EB",
      badge: "Realiti Bangunan Komersial (-57% Kuasa)",
      desc: "Dalam bangunan sebenar (sistem VAV), sebahagian damper bilik ditutup tetapi tekanan statik duktus utama mesti dikekalkan (contohnya ≥ 80 Pa) supaya bilik paling jauh masih mendapat udara. VFD memperlahankan motor kepada ~1125 RPM—masih menjimatkan 57% tenaga berbanding damper sahaja.",
    },
  };

  const activeCtrl = controlDetails[controlMode];

  /* =========================================================
     FUNGSI FIZIK TEPAT BAHAGIAN 3 (FAN ENERGY INDEX - FEI)
     FEI = Kuasa Rujukan Piawai (AMCA 208) / Kuasa Sebenar Kipas
     ========================================================= */
  const computeFei = (q: number) => {
    const { p, power } = getCurvesPart1("axial", q);
    // Anggaran kuasa rujukan AMCA 208 / ASHRAE 90.1 pada titik (Q, P)
    const refPower = (q * (p + 25) * 1.15) / 0.56 + 65;
    const actualPower = power / 0.82; // termasuk kecekapan motor
    const fei = Number((refPower / Math.max(50, actualPower)).toFixed(2));
    return { p: Math.round(p), refPower: Math.round(refPower), actualPower: Math.round(actualPower), fei };
  };

  const feiData = computeFei(feiFlowQ);
  const feiPass = feiData.fei >= 1.0;

  return (
    <div className="engineering-grid min-h-[calc(100vh-3.5rem)] py-8 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* HERO PENGENALAN DARI SIFAR */}
        <section className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm sm:p-9">
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200">
            <Gauge className="h-3.5 w-3.5" />
            <span>HAB RUJUKAN INDUSTRI • DARI SIFAR KE GERAK HATI JURUTERA</span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Panduan Lengkap Lengkung Kipas, Kawalan VFD &amp; Fan Energy Index (FEI)
          </h1>
          <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-600">
            Direka khusus untuk pelajar yang bermula daripada <strong>pengetahuan sifar</strong>. Sebelum membaca sebarang graf,
            bayangkan sebuah kipas seperti <strong>pam air</strong> dan duktus HVAC seperti <strong>paip air</strong>:
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4">
              <span className="text-xs font-extrabold text-blue-800">1. Kadar Aliran Udara (Q, m³/s)</span>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Berapa banyak isipadu udara yang bergerak setiap saat. Ibarat jumlah liter air yang keluar daripada paip.
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <span className="text-xs font-extrabold text-emerald-800">2. Tekanan Statik (ΔPs, Pa)</span>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                “Daya tolakan” yang diperlukan untuk menolak udara menembusi halangan duktus, penapis habuk, dan selekoh.
              </p>
            </div>
            <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4">
              <span className="text-xs font-extrabold text-amber-800">3. Kuasa Motor (P, Watt)</span>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Tenaga elektrik yang perlu dibayar untuk memusingkan kipas. Lebih cekap kipas, lebih rendah Watt untuk aliran yang sama.
              </p>
            </div>
          </div>
        </section>

        {/* =========================================================
            BAHAGIAN 1: 3 LENGKUNG UTAMA & PERBANDINGAN JENIS KIPAS
           ========================================================= */}
        <section className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                Bahagian 1 • Membaca 3 Lengkung Serentak
              </span>
              <h2 className="mt-0.5 text-xl font-extrabold text-slate-900">
                Tekanan, Kuasa Motor &amp; Kecekapan: Kipas Paksi vs Kipas Empar
              </h2>
            </div>

            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                onClick={() => setFanType("axial")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  fanType === "axial"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Kipas Paksi (Axial)
              </button>
              <button
                onClick={() => setFanType("centrifugal")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  fanType === "centrifugal"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Kipas Empar (Backward-Inclined)
              </button>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Dalam katalog industri, jurutera tidak melihat lengkung tekanan sahaja—mereka membaca{" "}
            <strong>3 lengkung serentak</strong>. Perhatikan perbezaan paling kritikal pada{" "}
            <strong className="text-red-600">Garis Merah (Kuasa Motor)</strong>: bagi <strong>Kipas Paksi</strong>, kuasa
            motor <em>meningkat</em> apabila aliran terlalu rendah (risiko motor <em>overload</em> jika duktus tersumbat).
            Sebaliknya, <strong>Kipas Empar Backward-Inclined</strong> bersifat <em>non-overloading</em>—kuasanya memuncak di
            tengah dan menurun semula di kedua-dua hujung.
          </p>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
            {/* Graf 3-Lengkung Interaktif */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              <div className="mb-2 flex flex-wrap justify-center gap-4 text-[11px] font-bold">
                <span className="flex items-center gap-1.5 text-blue-700">
                  <span className="inline-block h-1 w-4 rounded bg-blue-600" />
                  Tekanan ΔPs (Pa)
                </span>
                <span className="flex items-center gap-1.5 text-red-600">
                  <span className="inline-block h-1 w-4 rounded bg-red-600" />
                  Kuasa Motor (W)
                </span>
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-emerald-600" />
                  Kecekapan η (%)
                </span>
              </div>

              <svg viewBox="0 0 320 180" className="h-56 w-full rounded-xl bg-white p-1 ring-1 ring-slate-200/70">
                {/* Zon Stall untuk Axial */}
                {fanType === "axial" && (
                  <>
                    <rect x="38" y="16" width={mapX1(0.55) - 38} height="139" fill="#FEE2E2" opacity="0.55" />
                    <text x={(38 + mapX1(0.55)) / 2} y="29" textAnchor="middle" className="fill-red-700 text-[8.5px] font-extrabold">
                      ZON STALL &amp; OVERLOAD
                    </text>
                  </>
                )}

                {/* Paksi */}
                <line x1="38" y1="155" x2="305" y2="155" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1="38" y1="16" x2="38" y2="155" stroke="#94A3B8" strokeWidth="1.5" />
                <text x="170" y="172" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-semibold">
                  Kadar Aliran Udara Q (m³/s)
                </text>

                {/* 3 Lengkung */}
                <path d={path1P} fill="none" stroke="#2563EB" strokeWidth="2.8" />
                <path d={path1Pwr} fill="none" stroke="#DC2626" strokeWidth="2.4" />
                <path d={path1Eff} fill="none" stroke="#059669" strokeWidth="2.2" strokeDasharray="5 3" />

                {/* Garis Kursor Menegak Mengikut Slider Q */}
                <line
                  x1={mapX1(flowQ1)}
                  y1="16"
                  x2={mapX1(flowQ1)}
                  y2="155"
                  stroke="#0F172A"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                <circle cx={mapX1(flowQ1)} cy={mapY1P(cur1.p)} r="4.5" fill="#2563EB" stroke="#FFF" strokeWidth="1.5" />
                <circle cx={mapX1(flowQ1)} cy={mapY1Pwr(cur1.power)} r="4.5" fill="#DC2626" stroke="#FFF" strokeWidth="1.5" />
                <circle cx={mapX1(flowQ1)} cy={mapY1Eff(cur1.eff)} r="4.5" fill="#059669" stroke="#FFF" strokeWidth="1.5" />
              </svg>
            </div>

            {/* Kawalan Slider & Bacaan Langsung */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">Gerakkan Titik Aliran (Q):</span>
                  <span className="font-mono text-sm font-extrabold text-blue-700">
                    {flowQ1.toFixed(2)} m³/s
                  </span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={1.45}
                  step={0.05}
                  value={flowQ1}
                  onChange={(e) => setFlowQ1(Number(e.target.value))}
                  className="eng-slider mt-2"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-blue-50 p-2.5">
                  <span className="block text-[10px] font-semibold text-blue-700">Tekanan ΔPs</span>
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    {Math.round(cur1.p)} Pa
                  </span>
                </div>
                <div className="rounded-xl bg-red-50 p-2.5">
                  <span className="block text-[10px] font-semibold text-red-700">Kuasa Motor</span>
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    {Math.round(cur1.power)} W
                  </span>
                </div>
                <div className="rounded-xl bg-emerald-50 p-2.5">
                  <span className="block text-[10px] font-semibold text-emerald-700">Kecekapan</span>
                  <span className="font-mono text-sm font-extrabold text-slate-900">
                    {cur1.eff.toFixed(0)}%
                  </span>
                </div>
              </div>

              <div
                className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                  isOverloadRisk
                    ? "border-red-200 bg-red-50 text-red-900"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                {isOverloadRisk ? (
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>
                      <strong>Amaran Beban Lampau (Overload):</strong> Pada aliran rendah ini, kipas paksi menggunakan kuasa
                      paling tinggi ({Math.round(cur1.power)} W) walaupun udara hampir tidak mengalir!
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <span>
                      {fanType === "axial"
                        ? "Kipas paksi beroperasi lancar di sebelah kanan puncak. Perhatikan kecekapan memuncak sekitar Q = 0.90–1.05 m³/s (BEP)."
                        : "Perhatikan garis merah: walaupun aliran diubah dari minimum ke maksimum, kuasa motor kipas empar BI tidak pernah melonjak di luar kawalan (Non-Overloading)."}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            BAHAGIAN 2: KAWALAN ALIRAN HVAC (DAMPER VS VFD FIXED VS VAV)
           ========================================================= */}
        <section className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm sm:p-8">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
              Bahagian 2 • Kawalan Tenaga Bangunan Sebenar
            </span>
            <h2 className="mt-0.5 text-xl font-extrabold text-slate-900">
              Bagaimana Menurunkan Aliran dari 1.00 m³/s ke 0.65 m³/s? (Damper vs VFD)
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Pada waktu petang atau hujung minggu, bangunan tidak memerlukan 100% aliran udara. Bandingkan{" "}
              <strong>3 kaedah kawalan industri</strong> di bawah untuk melihat perbezaan bil elektriknya.
            </p>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
            {/* Graf Perbandingan 3 Strategi Kawalan */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              <svg viewBox="0 0 320 180" className="h-56 w-full rounded-xl bg-white p-1 ring-1 ring-slate-200/70">
                <line x1="38" y1="155" x2="305" y2="155" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1="38" y1="16" x2="38" y2="155" stroke="#94A3B8" strokeWidth="1.5" />
                <text x="170" y="172" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-semibold">
                  Kadar Aliran Q (m³/s) — Sasaran Baharu: 0.65 m³/s
                </text>

                {/* Garis sasaran Q = 0.65 */}
                <line x1={mapX2(0.65)} y1="16" x2={mapX2(0.65)} y2="155" stroke="#CBD5E1" strokeDasharray="3 3" />

                {/* Lengkung Asal 1450 RPM & System Curve Asal */}
                <path d={buildScaledFanPath(1.0)} fill="none" stroke="#94A3B8" strokeWidth="2" />
                <path d={sysFixedPath} fill="none" stroke="#F59E0B" strokeWidth="1.8" strokeDasharray="4 3" />

                {/* Titik Asal (1.0, 160) */}
                <circle cx={mapX2(1.0)} cy={mapY2(160)} r="4.5" fill="#64748B" />
                <text x={mapX2(1.0) + 7} y={mapY2(160) + 4} className="fill-slate-600 text-[8.5px] font-bold">
                  Asal (1.00 m³/s)
                </text>

                {/* Visualisasi Mengikut Kaedah Terpilih */}
                {controlMode === "damper" && (
                  <>
                    <path d={sysDamperPath} fill="none" stroke="#DC2626" strokeWidth="2.2" strokeDasharray="4 2" />
                    <circle cx={mapX2(0.65)} cy={mapY2(206)} r="6" fill="#DC2626" stroke="#FFF" strokeWidth="2" />
                    <text x={mapX2(0.65) + 8} y={mapY2(206) - 4} className="fill-red-700 text-[8.5px] font-extrabold">
                      Damper (206 Pa, 305 W)
                    </text>
                  </>
                )}

                {controlMode === "vfd_fixed" && (
                  <>
                    <path d={buildScaledFanPath(0.65)} fill="none" stroke="#059669" strokeWidth="2.6" />
                    <circle cx={mapX2(0.65)} cy={mapY2(68)} r="6" fill="#059669" stroke="#FFF" strokeWidth="2" />
                    <text x={mapX2(0.65) + 8} y={mapY2(68) + 12} className="fill-emerald-700 text-[8.5px] font-extrabold">
                      VFD Fixed (68 Pa, 77 W!)
                    </text>
                  </>
                )}

                {controlMode === "vfd_vav" && (
                  <>
                    <path d={sysVavPath} fill="none" stroke="#2563EB" strokeWidth="1.8" strokeDasharray="4 2" />
                    <path d={buildScaledFanPath(0.775)} fill="none" stroke="#2563EB" strokeWidth="2.6" />
                    <circle cx={mapX2(0.65)} cy={mapY2(114)} r="6" fill="#2563EB" stroke="#FFF" strokeWidth="2" />
                    <text x={mapX2(0.65) + 8} y={mapY2(114) - 5} className="fill-blue-700 text-[8.5px] font-extrabold">
                      VFD VAV (114 Pa, 132 W)
                    </text>
                  </>
                )}
              </svg>
            </div>

            {/* Pilihan 3 Strategi & Kad Penjimatan */}
            <div className="flex flex-col justify-between gap-3">
              <div className="space-y-2">
                {(
                  [
                    { id: "damper", label: "A. Tutup Damper Sahaja (1450 RPM)" },
                    { id: "vfd_fixed", label: "B. VFD + Sistem Tetap (943 RPM)" },
                    { id: "vfd_vav", label: "C. VFD + Sistem Berubah VAV (1125 RPM)" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setControlMode(item.id)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      controlMode === item.id
                        ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">{activeCtrl.badge}</span>
                  <span className="rounded-full bg-slate-900 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                    {activeCtrl.powerW} W
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{activeCtrl.desc}</p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            BAHAGIAN 3: FAN ENERGY INDEX (FEI — ASHRAE 90.1 / AMCA 208)
           ========================================================= */}
        <section className="rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-sm sm:p-8">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">
              Bahagian 3 • Piawaian Tenaga Moden (ASHRAE 90.1 &amp; AMCA 208)
            </span>
            <h2 className="mt-0.5 text-xl font-extrabold text-slate-900">
              Peta Visual Fan Energy Index (FEI): Cara Industri Menilai Kipas
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              <strong>FEI</strong> ialah nisbah antara <em>kuasa elektrik kipas rujukan piawai</em> dengan{" "}
              <em>kuasa elektrik sebenar kipas anda</em> pada titik aliran &amp; tekanan yang sama (
              <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-bold">
                FEI = P_rujukan / P_sebenar
              </code>
              ). Jika <strong>FEI ≥ 1.00</strong>, kipas anda <strong>Lulus</strong> (lebih jimat daripada piawaian). Jika{" "}
              <strong>FEI &lt; 1.00</strong>, kipas dianggap membazir tenaga.
            </p>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
            {/* Graf Gelembung Zon Lulus FEI */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              <svg viewBox="0 0 320 175" className="h-52 w-full rounded-xl bg-white p-1 ring-1 ring-slate-200/70">
                {/* Gelembung Hijau Zon Lulus FEI >= 1.00 */}
                <rect x={mapX1(0.68)} y="18" width={mapX1(1.18) - mapX1(0.68)} height="137" fill="#D1FAE5" opacity="0.65" rx="6" />
                <text x={(mapX1(0.68) + mapX1(1.18)) / 2} y="31" textAnchor="middle" className="fill-emerald-800 text-[8.5px] font-extrabold">
                  ZON LULUS (FEI ≥ 1.00)
                </text>

                <line x1="38" y1="155" x2="305" y2="155" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1="38" y1="16" x2="38" y2="155" stroke="#94A3B8" strokeWidth="1.5" />
                <text x="170" y="170" textAnchor="middle" className="fill-slate-500 text-[9.5px] font-semibold">
                  Kadar Aliran Q (m³/s)
                </text>

                <path d={path1P} fill="none" stroke="#2563EB" strokeWidth="2.8" />
                <circle
                  cx={mapX1(feiFlowQ)}
                  cy={mapY1P(feiData.p)}
                  r="6.5"
                  fill={feiPass ? "#059669" : "#DC2626"}
                  stroke="#FFF"
                  strokeWidth="2"
                />
                <text
                  x={mapX1(feiFlowQ) > 220 ? mapX1(feiFlowQ) - 10 : mapX1(feiFlowQ) + 10}
                  y={Math.max(28, mapY1P(feiData.p) - 6)}
                  textAnchor={mapX1(feiFlowQ) > 220 ? "end" : "start"}
                  className={`text-[9.5px] font-extrabold ${feiPass ? "fill-emerald-800" : "fill-red-700"}`}
                >
                  FEI = {feiData.fei.toFixed(2)}
                </text>
              </svg>
            </div>

            {/* Kalkulator & Penilaian FEI */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">Uji Titik Operasi Aliran (Q):</span>
                  <span className="font-mono font-bold text-blue-700">{feiFlowQ.toFixed(2)} m³/s</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={1.4}
                  step={0.05}
                  value={feiFlowQ}
                  onChange={(e) => setFeiFlowQ(Number(e.target.value))}
                  className="eng-slider mt-2"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <span className="block text-[10px] text-slate-500">Kuasa Rujukan</span>
                  <span className="font-mono text-sm font-bold text-slate-900">{feiData.refPower} W</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-2.5">
                  <span className="block text-[10px] text-slate-500">Kuasa Sebenar</span>
                  <span className="font-mono text-sm font-bold text-slate-900">{feiData.actualPower} W</span>
                </div>
                <div className={`rounded-xl p-2.5 ${feiPass ? "bg-emerald-50" : "bg-red-50"}`}>
                  <span className={`block text-[10px] font-bold ${feiPass ? "text-emerald-700" : "text-red-700"}`}>
                    Nilai FEI
                  </span>
                  <span className={`font-mono text-sm font-extrabold ${feiPass ? "text-emerald-800" : "text-red-700"}`}>
                    {feiData.fei.toFixed(2)}
                  </span>
                </div>
              </div>

              <div
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
                  feiPass
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                {feiPass ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>LULUS ASHRAE 90.1 (FEI ≥ 1.00) — Titik operasi jimat tenaga!</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
                    <span>GAGAL (FEI &lt; 1.00) — Terlalu jauh daripada BEP; pilih saiz kipas lain.</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Footer CTA ke Modul & Makmal */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-sm">
          <div className="flex items-center gap-2.5 text-xs text-slate-600">
            <Zap className="h-4 w-4 text-amber-500" />
            <span>
              <strong>Tip FYP:</strong> Masukkan perbandingan kawalan VFD dan pengiraan <strong>FEI</strong> daripada data CFD anda ke dalam Bab 4 tesis untuk markah cemerlang.
            </span>
          </div>
          <div className="flex gap-2">
            <Link
              href="/modul"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Kembali ke Modul M1–M9
            </Link>
            <Link
              href="/makmal"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Uji di Makmal Maya
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
