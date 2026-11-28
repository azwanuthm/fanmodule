"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Sliders } from "lucide-react";

interface Props {
  moduleId: string;
}

export default function ModuleVisuals({ moduleId }: Props) {
  switch (moduleId) {
    case "m1":
      return <VisualM1DuctBlockage />;
    case "m2":
      return <VisualM2EulerSwirl />;
    case "m3":
      return <VisualM3TwistLab />;
    case "m4":
      return <VisualM4FanLaws />;
    case "m5":
      return <VisualM5TradeoffRadar />;
    case "m6":
      return <VisualM6BladeSlices />;
    case "m7":
      return <VisualM7TipLeakage />;
    case "m8":
      return <VisualM8TestRig />;
    case "m9":
      return <VisualM9CfdDomain />;
    default:
      return null;
  }
}

/* =========================================================
   M1: Simulator Halangan Duktus & Titik Operasi
   ========================================================= */
function VisualM1DuctBlockage() {
  const [blockage, setBlockage] = useState(30); // % sekatan damper/penapis

  // Pengiraan ringkas titik operasi
  const flowQ = Number((1.35 - (blockage / 100) * 1.05).toFixed(2));
  const pressurePa = Math.round(40 + Math.pow(blockage / 100, 1.35) * 185);
  const isStall = blockage >= 72;

  // Koordinat titik operasi pada graf mini SVG (x: 30..210, y: 120..20)
  const opX = 30 + (flowQ / 1.4) * 180;
  const opY = 120 - (pressurePa / 250) * 100;

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Visualisasi Interaktif M1: Kesan Rintangan Sistem
          </h3>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            isStall
              ? "bg-red-100 text-red-700"
              : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {isStall ? "Amaran: Memasuki Zon Stall!" : "Operasi Stabil (BEP)"}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Rajah Duktus 2D */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <svg viewBox="0 0 280 130" className="h-36 w-full">
            {/* Dinding Duktus */}
            <rect x="15" y="22" width="250" height="86" fill="#F8FAFC" stroke="#475569" strokeWidth="2.5" rx="4" />
            {/* Kipas di x=65 */}
            <rect x="58" y="48" width="14" height="34" fill="#1E293B" rx="3" />
            <line x1="65" y1="25" x2="65" y2="48" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
            <line x1="65" y1="82" x2="65" y2="105" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
            <text x="65" y="122" textAnchor="middle" className="fill-slate-500 text-[9px] font-bold">
              Kipas 400mm
            </text>

            {/* Garisan Aliran Udara */}
            {[36, 65, 94].map((y, idx) => (
              <g key={idx}>
                <line
                  x1="22"
                  y1={y}
                  x2={182}
                  y2={y}
                  stroke={isStall ? "#EF4444" : "#2563EB"}
                  strokeWidth={Math.max(1.2, 3.2 - blockage / 45)}
                  strokeDasharray="6 4"
                />
                <polygon
                  points={`182,${y - 3} 190,${y} 182,${y + 3}`}
                  fill={isStall ? "#EF4444" : "#2563EB"}
                />
              </g>
            ))}

            {/* Sekatan / Penapis di x=205 */}
            <rect
              x="202"
              y="23"
              width="12"
              height={(blockage / 100) * 42}
              fill="#F59E0B"
              opacity="0.9"
            />
            <rect
              x="202"
              y={107 - (blockage / 100) * 42}
              width="12"
              height={(blockage / 100) * 42}
              fill="#F59E0B"
              opacity="0.9"
            />
            <text x="208" y="122" textAnchor="middle" className="fill-amber-700 text-[9px] font-bold">
              Sekatan ({blockage}%)
            </text>
          </svg>
        </div>

        {/* Mini Graf Fan Curve vs System Curve */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <svg viewBox="0 0 240 140" className="h-36 w-full">
            {/* Paksi */}
            <line x1="30" y1="120" x2="220" y2="120" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="30" y1="15" x2="30" y2="120" stroke="#94A3B8" strokeWidth="1.5" />
            <text x="125" y="135" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">
              Kadar Aliran Q (m³/s)
            </text>
            <text x="12" y="70" textAnchor="middle" transform="rotate(-90 12 70)" className="fill-slate-500 text-[9px] font-semibold">
              ΔPs (Pa)
            </text>

            {/* Zon Stall */}
            <rect x="30" y="15" width="48" height="105" fill="#FEE2E2" opacity="0.5" />
            <text x="54" y="27" textAnchor="middle" className="fill-red-600 text-[8px] font-bold">
              STALL
            </text>

            {/* Fan Curve (Biru) */}
            <path
              d="M 35 45 Q 65 55 85 40 Q 145 52 210 112"
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.5"
            />

            {/* System Curve (Oren) */}
            <path
              d={`M 30 120 Q ${opX * 0.72} ${120 - (120 - opY) * 0.3} ${opX} ${opY} L ${Math.min(215, opX + 25)} ${Math.max(18, opY - 25)}`}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeDasharray="4 2"
            />

            {/* Titik Operasi */}
            <circle cx={opX} cy={opY} r="5.5" fill={isStall ? "#DC2626" : "#059669"} stroke="#FFF" strokeWidth="2" />
            <text x={Math.min(180, opX + 8)} y={Math.max(28, opY - 6)} className="fill-slate-800 text-[9px] font-bold">
              ({flowQ} m³/s, {pressurePa} Pa)
            </text>
          </svg>
        </div>
      </div>

      {/* Kawalan Slider */}
      <div className="mt-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/80">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">Seret Tahap Sekatan Duktus / Penapis Tersumbat:</span>
          <span className="font-mono font-bold text-blue-700">{blockage}%</span>
        </div>
        <input
          type="range"
          min={5}
          max={85}
          step={5}
          value={blockage}
          onChange={(e) => setBlockage(Number(e.target.value))}
          className="eng-slider mt-2"
        />
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="rounded-lg bg-slate-50 p-1.5">
            <span className="block text-slate-500">Aliran (Q)</span>
            <span className="font-bold text-slate-900">{flowQ} m³/s</span>
          </div>
          <div className="rounded-lg bg-slate-50 p-1.5">
            <span className="block text-slate-500">Tekanan Statik</span>
            <span className="font-bold text-blue-700">{pressurePa} Pa</span>
          </div>
          <div className="rounded-lg bg-slate-50 p-1.5">
            <span className="block text-slate-500">Status Sistem</span>
            <span className={`font-bold ${isStall ? "text-red-600" : "text-emerald-600"}`}>
              {isStall ? "Rintangan Terlalu Tinggi" : "Seimbang"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   M2: Visualisasi Persamaan Euler & Pusaran (Swirl)
   ========================================================= */
function VisualM2EulerSwirl() {
  const [rpm, setRpm] = useState(1450);
  const [hasStator, setHasStator] = useState(false);

  const omega = (2 * Math.PI * rpm) / 60;
  const uMid = omega * 0.135;
  const vTheta2 = 0.42 * uMid;
  const deltaH0 = uMid * vTheta2; // J/kg
  const deltaPtIdeal = 1.184 * deltaH0;
  const swirlAngle = Math.min(48, Math.round((rpm / 2400) * 45));

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Visualisasi Interaktif M2: Aliran Masuk Lurus vs Pusaran (Swirl) Keluar
          </h3>
        </div>
        <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
          <input
            type="checkbox"
            checked={hasStator}
            onChange={(e) => setHasStator(e.target.checked)}
            className="accent-blue-600"
          />
          Tambah Stator (Pemulihan Swirl)
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <svg viewBox="0 0 460 135" className="h-36 w-full">
          {/* Duktus */}
          <line x1="20" y1="22" x2="440" y2="22" stroke="#475569" strokeWidth="2.5" />
          <line x1="20" y1="112" x2="440" y2="112" stroke="#475569" strokeWidth="2.5" />

          {/* Aliran Masuk Lurus (V_theta1 = 0) */}
          {[38, 67, 96].map((y, i) => (
            <g key={i}>
              <line x1="30" y1={y} x2="155" y2={y} stroke="#2563EB" strokeWidth="2" />
              <polygon points={`155,${y - 3} 163,${y} 155,${y + 3}`} fill="#2563EB" />
            </g>
          ))}
          <text x="90" y="15" textAnchor="middle" className="fill-blue-700 text-[10px] font-bold">
            Aliran Masuk Paksi (Vθ₁ = 0)
          </text>

          {/* Rotor */}
          <rect x="172" y="48" width="18" height="38" fill="#0F172A" rx="3" />
          <rect x="177" y="25" width="8" height="23" fill="#64748B" rx="2" />
          <rect x="177" y="86" width="8" height="23" fill="#64748B" rx="2" />
          <text x="181" y="128" textAnchor="middle" className="fill-slate-700 text-[9px] font-bold">
            Rotor ({rpm} RPM)
          </text>

          {/* Aliran Berpusar selepas Rotor */}
          {[38, 67, 96].map((y, i) => (
            <path
              key={i}
              d={`M 196 ${y} Q 235 ${y + swirlAngle * 0.45} 275 ${y - swirlAngle * 0.25}`}
              fill="none"
              stroke="#7C3AED"
              strokeWidth="2.2"
            />
          ))}
          <text x="235" y="15" textAnchor="middle" className="fill-violet-700 text-[10px] font-bold">
            Pusaran Swirl (Vθ₂ = {vTheta2.toFixed(1)} m/s)
          </text>

          {/* Stator (jika aktif) */}
          {hasStator ? (
            <>
              <rect x="285" y="24" width="10" height="86" fill="#059669" opacity="0.25" stroke="#059669" strokeDasharray="3 2" />
              <text x="290" y="128" textAnchor="middle" className="fill-emerald-700 text-[9px] font-bold">
                Stator
              </text>
              {[38, 67, 96].map((y, i) => (
                <g key={i}>
                  <line x1="305" y1={y} x2="425" y2={y} stroke="#059669" strokeWidth="2.2" />
                  <polygon points={`425,${y - 3} 433,${y} 425,${y + 3}`} fill="#059669" />
                </g>
              ))}
              <text x="370" y="15" textAnchor="middle" className="fill-emerald-700 text-[10px] font-bold">
                Aliran Diluruskan (+Tekanan Statik)
              </text>
            </>
          ) : (
            <>
              {[38, 67, 96].map((y, i) => (
                <path
                  key={i}
                  d={`M 275 ${y - swirlAngle * 0.25} Q 345 ${y + swirlAngle * 0.5} 425 ${y - swirlAngle * 0.3}`}
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="2"
                  strokeDasharray="5 3"
                />
              ))}
              <text x="365" y="15" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
                Tenaga Swirl Kekal (Tiada Stator)
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="mt-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/80">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">Kelajuan Putaran Rotor (N):</span>
          <span className="font-mono font-bold text-blue-700">{rpm} RPM</span>
        </div>
        <input
          type="range"
          min={900}
          max={2400}
          step={50}
          value={rpm}
          onChange={(e) => setRpm(Number(e.target.value))}
          className="eng-slider mt-2"
        />
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="rounded-lg bg-slate-50 p-1.5">
            <span className="block text-slate-500">Halaju Bilah (U_mid)</span>
            <span className="font-bold text-slate-900">{uMid.toFixed(1)} m/s</span>
          </div>
          <div className="rounded-lg bg-slate-50 p-1.5">
            <span className="block text-slate-500">Kerja Euler (Δh₀)</span>
            <span className="font-bold text-violet-700">{deltaH0.toFixed(0)} J/kg</span>
          </div>
          <div className="rounded-lg bg-slate-50 p-1.5">
            <span className="block text-slate-500">Tekanan Ideal</span>
            <span className="font-bold text-blue-700">
              {(hasStator ? deltaPtIdeal * 1.12 : deltaPtIdeal).toFixed(0)} Pa
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   M3: Makmal Mini Bilah Tanpa Twist vs Auto-Twist
   ========================================================= */
function VisualM3TwistLab() {
  const [autoTwist, setAutoTwist] = useState(false);

  const stations = [
    { name: "Pangkal (30% r)", u: 12.1, vz: 9.1, phi: 36.8 },
    { name: "Tengah (60% r)", u: 20.5, vz: 9.1, phi: 23.9 },
    { name: "Hujung (90% r)", u: 28.8, vz: 9.1, phi: 17.5 },
  ];

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Visualisasi Interaktif M3: Mengapa Bilah Mesti Mempunyai Twist?
          </h3>
        </div>
        <div className="flex rounded-xl bg-white p-1 ring-1 ring-slate-200">
          <button
            onClick={() => setAutoTwist(false)}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
              !autoTwist ? "bg-red-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Bilah Rata (Tanpa Twist)
          </button>
          <button
            onClick={() => setAutoTwist(true)}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
              autoTwist ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Bilah Auto-Twist
          </button>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {stations.map((st) => {
          const beta = autoTwist ? st.phi + 5.0 : 28.9;
          const alpha = Number((beta - st.phi).toFixed(1));
          const isBad = alpha < 0 || alpha > 11.5;

          return (
            <div
              key={st.name}
              className={`rounded-xl border bg-white p-3 transition ${
                isBad ? "border-red-300 ring-1 ring-red-100" : "border-emerald-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{st.name}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    isBad ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  α = {alpha}°
                </span>
              </div>

              <svg viewBox="0 0 180 100" className="my-2 h-24 w-full">
                {/* Satah putaran */}
                <line x1="15" y1="68" x2="165" y2="68" stroke="#CBD5E1" strokeDasharray="3 3" />
                {/* Aliran relatif W */}
                <line
                  x1="35"
                  y1={68 - Math.tan((st.phi * Math.PI) / 180) * 45}
                  x2="130"
                  y2="68"
                  stroke="#7C3AED"
                  strokeWidth="1.8"
                  strokeDasharray="4 2"
                />
                {/* Aerofoil berputar mengikut sudut beta */}
                <g transform={`translate(90, 56) rotate(${beta})`}>
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="38"
                    ry="6"
                    fill={isBad ? "#FCA5A5" : "#93C5FD"}
                    stroke={isBad ? "#DC2626" : "#2563EB"}
                    strokeWidth="2"
                  />
                </g>
                {isBad && (
                  <text x="90" y="18" textAnchor="middle" className="fill-red-600 text-[9px] font-bold">
                    {alpha < 0 ? "Angkatan Negatif / Sekat!" : "Risiko Stall!"}
                  </text>
                )}
              </svg>

              <div className="flex justify-between text-[10px] text-slate-600">
                <span>U = {st.u} m/s</span>
                <span>φ = {st.phi}°</span>
                <span className="font-bold text-slate-900">β = {beta.toFixed(1)}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================
   M4: Kalkulator Visual Fan Laws (Q, ΔP, P)
   ========================================================= */
function VisualM4FanLaws() {
  const [rpmRatio, setRpmRatio] = useState(1.2); // N2 / N1

  const qRatio = rpmRatio;
  const pRatio = Math.pow(rpmRatio, 2);
  const powerRatio = Math.pow(rpmRatio, 3);
  const newRpm = Math.round(1450 * rpmRatio);

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex items-center gap-2">
        <Sliders className="h-4 w-4 text-blue-600" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Visualisasi Interaktif M4: Kesan Kuasa Tiga (N³) dalam Fan Laws
        </h3>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">
            Ubah Kelajuan Putaran (Asal: 1450 RPM → Baharu: {newRpm} RPM)
          </span>
          <span className="font-mono font-bold text-blue-700">{rpmRatio.toFixed(2)}× RPM</span>
        </div>
        <input
          type="range"
          min={0.7}
          max={1.4}
          step={0.05}
          value={rpmRatio}
          onChange={(e) => setRpmRatio(Number(e.target.value))}
          className="eng-slider mt-2"
        />

        {/* Bar Perbandingan */}
        <div className="mt-4 space-y-3">
          {[
            { label: "Kadar Aliran (Q ∝ N)", val: qRatio, unit: `${(1.0 * qRatio).toFixed(2)} m³/s`, color: "bg-blue-500" },
            { label: "Tekanan Statik (ΔP ∝ N²)", val: pRatio, unit: `${Math.round(160 * pRatio)} Pa`, color: "bg-indigo-500" },
            { label: "Kuasa Motor (P ∝ N³)", val: powerRatio, unit: `${Math.round(280 * powerRatio)} W`, color: powerRatio > 1.8 ? "bg-red-500" : "bg-amber-500" },
          ].map((bar) => (
            <div key={bar.label}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-slate-700">{bar.label}</span>
                <span className="font-mono font-bold text-slate-900">
                  {bar.val.toFixed(2)}× ({bar.unit})
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${bar.color}`}
                  style={{ width: `${Math.min(100, (bar.val / 2.8) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   M5: Carta Radar Kompromi Reka Bentuk (Trade-off Radar)
   ========================================================= */
function VisualM5TradeoffRadar() {
  const profiles: Record<string, { label: string; desc: string; scores: number[] }> = {
    baseline: {
      label: "Rujukan HVAC 400mm (Seimbang)",
      desc: "6 bilah, 1450 RPM, NACA 4412 — titik keseimbangan terbaik antara tekanan, bunyi dan kos.",
      scores: [72, 78, 82, 80, 78],
    },
    moreBlades: {
      label: "+ Tambah Bilah (9 Bilah)",
      desc: "Tekanan statik meningkat, tetapi seretan (drag), berat, blockage dan kos turut meningkat.",
      scores: [92, 70, 68, 65, 55],
    },
    highRpm: {
      label: "+ Naikkan RPM (2400 RPM)",
      desc: "Tekanan & aliran melonjak kuat, tetapi bunyi (tip speed tinggi) dan kuasa elektrik merosot teruk.",
      scores: [95, 92, 60, 28, 70],
    },
    bigDiameter: {
      label: "+ Diameter Besar, RPM Rendah",
      desc: "Sangat cekap dan senyap untuk aliran tinggi, tetapi memerlukan ruang pemasangan besar dan kos tinggi.",
      scores: [65, 95, 92, 94, 48],
    },
  };

  const [selected, setSelected] = useState("baseline");
  const axes = ["Tekanan", "Aliran", "Kecekapan", "Kesenyapan", "Kos / Ringkas"];
  const current = profiles[selected];

  const cx = 110;
  const cy = 95;
  const rMax = 68;

  const getPoint = (idx: number, score: number) => {
    const angle = (idx / 5) * Math.PI * 2 - Math.PI / 2;
    const r = (score / 100) * rMax;
    return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
  };

  const polygonPoints = current.scores.map((s, i) => getPoint(i, s)).join(" ");

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex items-center gap-2">
        <Sliders className="h-4 w-4 text-blue-600" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Visualisasi Interaktif M5: Peta Kompromi Reka Bentuk (Trade-off Radar)
        </h3>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-2">
        <div className="space-y-2">
          {Object.entries(profiles).map(([key, prof]) => (
            <button
              key={key}
              onClick={() => setSelected(key)}
              className={`w-full rounded-xl border p-2.5 text-left text-xs transition ${
                selected === key
                  ? "border-blue-600 bg-blue-600 font-bold text-white shadow-sm"
                  : "border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50"
              }`}
            >
              {prof.label}
            </button>
          ))}
          <p className="rounded-xl bg-white p-3 text-xs leading-relaxed text-slate-600 ring-1 ring-slate-200">
            <strong className="text-slate-900">Analisis Kompromi:</strong> {current.desc}
          </p>
        </div>

        <div className="flex justify-center rounded-xl border border-slate-200 bg-white p-3">
          <svg viewBox="0 0 220 190" className="h-48 w-56">
            {[25, 50, 75, 100].map((lvl) => (
              <polygon
                key={lvl}
                points={axes.map((_, i) => getPoint(i, lvl)).join(" ")}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            ))}
            {axes.map((label, i) => {
              const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
              const lx = cx + (rMax + 18) * Math.cos(angle);
              const ly = cy + (rMax + 14) * Math.sin(angle);
              return (
                <g key={label}>
                  <line x1={cx} y1={cy} x2={cx + rMax * Math.cos(angle)} y2={cy + rMax * Math.sin(angle)} stroke="#CBD5E1" />
                  <text x={lx} y={ly} textAnchor="middle" className="fill-slate-700 text-[8.5px] font-bold">
                    {label}
                  </text>
                </g>
              );
            })}
            <polygon
              points={polygonPoints}
              fill="rgba(37, 99, 235, 0.25)"
              stroke="#2563EB"
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   M6: Rajah Hirisan 7 Stesen Bilah (BEMT ke CAD)
   ========================================================= */
function VisualM6BladeSlices() {
  const [activeIdx, setActiveIdx] = useState(3);
  const stations = [
    { id: 1, r: 79, c: 52.6, twist: 44.2, dT: 1.15, dQ: 0.088 },
    { id: 2, r: 98, c: 55.2, twist: 37.8, dT: 1.48, dQ: 0.102 },
    { id: 3, r: 116, c: 57.9, twist: 32.9, dT: 1.79, dQ: 0.114 },
    { id: 4, r: 135, c: 60.1, twist: 29.0, dT: 2.12, dQ: 0.125 },
    { id: 5, r: 154, c: 60.8, twist: 25.9, dT: 2.41, dQ: 0.136 },
    { id: 6, r: 172, c: 60.5, twist: 23.4, dT: 2.58, dQ: 0.144 },
    { id: 7, r: 191, c: 59.8, twist: 21.3, dT: 2.24, dQ: 0.132 },
  ];
  const st = stations[activeIdx];

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex items-center gap-2">
        <Sliders className="h-4 w-4 text-blue-600" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Visualisasi Interaktif M6: Klik Mana-Mana 7 Stesen Bilah (BEMT → SolidWorks Loft)
        </h3>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-2">
        {/* Bilah Terhiris 7 Jalur */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-col-reverse gap-1">
            {stations.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setActiveIdx(idx)}
                className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeIdx === idx
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-blue-50"
                }`}
                style={{ width: `${72 + (s.c - 50) * 2.2}%`, margin: "0 auto" }}
              >
                <span>Stesen {s.id}</span>
                <span className="font-mono text-[10px]">r = {s.r} mm</span>
              </button>
            ))}
          </div>
          <div className="mt-2 rounded-b-xl bg-slate-800 py-1.5 text-center text-[10px] font-bold text-slate-200">
            HAB ROTOR (Ø140 mm)
          </div>
        </div>

        {/* Kad Data Stesen Terpilih */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-sm font-extrabold text-slate-900">Stesen #{st.id}</span>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
              Satah Loft SolidWorks
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-lg bg-slate-50 p-2">
              <span className="block text-[10px] text-slate-500">Jejari (r)</span>
              <span className="font-mono font-bold text-slate-900">{st.r} mm</span>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <span className="block text-[10px] text-slate-500">Kord (c)</span>
              <span className="font-mono font-bold text-slate-900">{st.c} mm</span>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <span className="block text-[10px] text-slate-500">Sudut Twist (β)</span>
              <span className="font-mono font-bold text-blue-700">{st.twist}°</span>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <span className="block text-[10px] text-slate-500">Sumbangan dT / dQ</span>
              <span className="font-mono font-bold text-emerald-700">
                {st.dT} N / {st.dQ} Nm
              </span>
            </div>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-600">
            Perhatikan bahawa Stesen 5–6 menjana tujahan terbesar, manakala Stesen 7 sedikit menurun akibat kehilangan hujung (*Prandtl tip loss*).
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   M7: Visualisasi Kebocoran Hujung (Tip Leakage Vortex)
   ========================================================= */
function VisualM7TipLeakage() {
  const [clearance, setClearance] = useState(2.5); // mm
  const pressureLossPct = Number((4.5 + clearance * 2.1).toFixed(1));
  const gapPx = 6 + clearance * 3.5;

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex items-center gap-2">
        <Sliders className="h-4 w-4 text-blue-600" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Visualisasi Interaktif M7: Kesan Tip Clearance ke atas Kebocoran Pusaran
        </h3>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <svg viewBox="0 0 380 120" className="h-32 w-full">
          {/* Dinding Duktus Atas */}
          <rect x="20" y="12" width="340" height="14" fill="#334155" />
          <text x="190" y="22" textAnchor="middle" className="fill-white text-[9px] font-bold">
            DINDING DUKTUS (PEUN)
          </text>

          {/* Hujung Bilah */}
          <rect x="150" y={26 + gapPx} width="80" height={80 - gapPx} fill="#94A3B8" stroke="#475569" strokeWidth="2" rx="3" />
          <text x="190" y={68 + gapPx * 0.4} textAnchor="middle" className="fill-slate-900 text-[10px] font-bold">
            HUJUNG BILAH
          </text>

          {/* Label Sisi Tekanan */}
          <text x="80" y="75" textAnchor="middle" className="fill-blue-700 text-[10px] font-bold">
            Sisi Sedutan (Tekanan Rendah)
          </text>
          <text x="300" y="75" textAnchor="middle" className="fill-emerald-700 text-[10px] font-bold">
            Sisi Tekanan (Tekanan Tinggi)
          </text>

          {/* Anak Panah Bocor (Tip Leakage Vortex) */}
          <path
            d={`M 255 58 Q 225 ${26 + gapPx / 2} 190 ${26 + gapPx / 2} Q 145 ${26 + gapPx / 2} 125 56`}
            fill="none"
            stroke="#DC2626"
            strokeWidth={Math.min(5, 1.5 + clearance * 0.45)}
            strokeDasharray="5 3"
          />
          <circle cx="122" cy="58" r={3 + clearance * 0.5} fill="#EF4444" opacity="0.35" />
          <text x="190" y={22 + gapPx * 0.5} textAnchor="middle" className="fill-red-700 text-[9px] font-bold">
            Celahan: {clearance.toFixed(1)} mm
          </text>
        </svg>
      </div>

      <div className="mt-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/80">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">Laras Tip Clearance (Kelegaan Hujung):</span>
          <span className="font-mono font-bold text-red-600">
            {clearance.toFixed(1)} mm → Kehilangan ≈ {pressureLossPct}%
          </span>
        </div>
        <input
          type="range"
          min={1.0}
          max={8.0}
          step={0.5}
          value={clearance}
          onChange={(e) => setClearance(Number(e.target.value))}
          className="eng-slider mt-2"
        />
      </div>
    </div>
  );
}

/* =========================================================
   M8: Anatomi Interaktif Rig Ujian ISO 5801
   ========================================================= */
function VisualM8TestRig() {
  const [selectedPart, setSelectedPart] = useState("straightener");

  const parts: Record<string, { name: string; desc: string }> = {
    inlet: {
      name: "Salur Masuk (Bellmouth Inlet)",
      desc: "Memastikan udara masuk ke dalam duktus dengan lancar tanpa pemisahan aliran di tepi tajam.",
    },
    fan: {
      name: "Kipas Ujian 400 mm",
      desc: "Menjana kenaikan tekanan dan aliran udara; disambungkan kepada tachometer (RPM) dan wattmeter.",
    },
    straightener: {
      name: "Pelurus Aliran (Flow Straightener)",
      desc: "Komponen kritikal! Menyingkirkan pusaran (swirl) selepas kipas supaya bacaan sensor tekanan statik tidak ralat.",
    },
    sensor: {
      name: "Pressure Tapping & Anemometer",
      desc: "Mengukur kenaikan tekanan statik dinding (ΔPs) dan profil halaju untuk mengira kadar aliran Q.",
    },
    damper: {
      name: "Damper Boleh Laras",
      desc: "Mengubah rintangan sistem (K) secara berperingkat dari 100% terbuka hingga 15% untuk memplot keseluruhan Fan Curve.",
    },
  };

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex items-center gap-2">
        <Info className="h-4 w-4 text-blue-600" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Visualisasi Interaktif M8: Klik Komponen Rig Ujian Duktus 400 mm
        </h3>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(parts).map(([key, p]) => (
          <button
            key={key}
            onClick={() => setSelectedPart(key)}
            className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
              selectedPart === key
                ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4">
        <span className="text-xs font-extrabold text-blue-700">{parts[selectedPart].name}</span>
        <p className="mt-1 text-xs leading-relaxed text-slate-700">{parts[selectedPart].desc}</p>
      </div>
    </div>
  );
}

/* =========================================================
   M9: Rajah Domain CFD 3D/5D Interaktif (SWSF / ANSYS)
   ========================================================= */
function VisualM9CfdDomain() {
  const [isProperDomain, setIsProperDomain] = useState(true);

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Visualisasi Interaktif M9: Persediaan Domain CFD (SWSF / ANSYS)
          </h3>
        </div>
        <div className="flex rounded-xl bg-white p-1 ring-1 ring-slate-200">
          <button
            onClick={() => setIsProperDomain(false)}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
              !isProperDomain ? "bg-red-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Domain Pendek (&lt;1D)
          </button>
          <button
            onClick={() => setIsProperDomain(true)}
            className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
              isProperDomain ? "bg-emerald-600 text-white" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Domain Standard (3D / 5D)
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <svg viewBox="0 0 460 130" className="h-36 w-full">
          {/* Domain Duktus */}
          <rect
            x={isProperDomain ? 20 : 120}
            y="25"
            width={isProperDomain ? 420 : 165}
            height="74"
            fill="#F8FAFC"
            stroke="#334155"
            strokeWidth="2"
          />

          {/* Sempadan Inlet */}
          <line
            x1={isProperDomain ? 20 : 120}
            y1="25"
            x2={isProperDomain ? 20 : 120}
            y2="99"
            stroke="#2563EB"
            strokeWidth="4"
          />
          <text x={isProperDomain ? 25 : 125} y="18" className="fill-blue-700 text-[9px] font-bold">
            INLET (Volume Flow)
          </text>

          {/* Zon MRF / Rotating Region */}
          <rect x="165" y="29" width="52" height="66" fill="#DBEAFE" stroke="#2563EB" strokeDasharray="4 2" />
          <text x="191" y="65" textAnchor="middle" className="fill-blue-900 text-[8.5px] font-bold">
            MRF / Rotor
          </text>
          <text x="191" y="76" textAnchor="middle" className="fill-blue-700 text-[8px]">
            1450 RPM
          </text>

          {/* Sempadan Outlet */}
          <line
            x1={isProperDomain ? 440 : 285}
            y1="25"
            x2={isProperDomain ? 440 : 285}
            y2="99"
            stroke={isProperDomain ? "#059669" : "#DC2626"}
            strokeWidth="4"
          />
          <text
            x={isProperDomain ? 435 : 280}
            y="18"
            textAnchor="end"
            className={`text-[9px] font-bold ${isProperDomain ? "fill-emerald-700" : "fill-red-600"}`}
          >
            OUTLET (0 Pa Gauge)
          </text>

          {/* Label Dimensi atau Amaran */}
          {isProperDomain ? (
            <>
              <text x="92" y="116" textAnchor="middle" className="fill-slate-600 text-[9px] font-bold">
                ← Inlet ≥ 3D (1.2 m) →
              </text>
              <text x="330" y="116" textAnchor="middle" className="fill-slate-600 text-[9px] font-bold">
                ← Outlet ≥ 5D (2.0 m) — Aliran Stabil →
              </text>
            </>
          ) : (
            <>
              <path d="M 285 45 Q 260 55 280 72" fill="none" stroke="#DC2626" strokeWidth="2.5" />
              <text x="355" y="66" textAnchor="middle" className="fill-red-600 text-[9px] font-bold">
                AMARAN: Reversed Flow!
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="mt-2 flex items-center gap-2 text-xs">
        {isProperDomain ? (
          <>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span className="font-medium text-emerald-800">
              Penumpuan (convergence) lancar dan bacaan ΔPs tepat tanpa gangguan sempadan keluar.
            </span>
          </>
        ) : (
          <>
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span className="font-medium text-red-800">
              Domain keluar terlalu pendek memotong pusaran rotor — punca utama ralat &quot;Reversed Flow&quot; dalam ANSYS/SWSF.
            </span>
          </>
        )}
      </div>
    </div>
  );
}
