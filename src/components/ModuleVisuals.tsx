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
  const [blockage, setBlockage] = useState(35); // % sekatan damper di salur keluar

  // Titik operasi tepat di atas lengkung Fan Curve (persamaan polinomial licin)
  // t = 0 (aliran maksimum / free delivery) -> t = 1 (aliran rendah / stall)
  const t = blockage / 100;
  const flowQ = Number((1.35 - t * 1.05).toFixed(2)); // 1.35 -> 0.30 m3/s

  // Fungsi Fan Curve sebenar ΔPs(Q) untuk graf & bacaan supaya 100% sepadan
  const getFanCurvePa = (q: number) => {
    if (q < 0.55) {
      // Zon stall (lekukan di kiri puncak)
      return 165 + 45 * Math.sin(((q - 0.25) / 0.3) * (Math.PI / 2));
    }
    // Zon operasi stabil (cerun negatif dari puncak ~210 Pa ke 20 Pa)
    const norm = (q - 0.55) / (1.4 - 0.55);
    return 210 - 190 * Math.pow(norm, 1.55);
  };

  const pressurePa = Math.round(getFanCurvePa(flowQ));
  const isStall = flowQ < 0.55;

  // Pemetaan koordinat SVG graf (x: 32..218 untuk Q: 0..1.45, y: 120..18 untuk P: 0..240)
  const mapX = (q: number) => 32 + (q / 1.45) * 186;
  const mapY = (p: number) => 120 - (p / 240) * 102;

  const opX = mapX(flowQ);
  const opY = mapY(pressurePa);

  // Jana laluan Fan Curve tepat daripada fungsi getFanCurvePa
  const fanCurvePath = Array.from({ length: 28 }, (_, i) => {
    const q = 0.2 + (i / 27) * 1.2;
    const p = getFanCurvePa(q);
    return `${i === 0 ? "M" : "L"} ${mapX(q).toFixed(1)} ${mapY(p).toFixed(1)}`;
  }).join(" ");

  // Jana laluan System Curve (ΔP = K * Q^2) yang melalui tepat titik operasi (flowQ, pressurePa)
  const kSys = pressurePa / Math.pow(Math.max(0.15, flowQ), 2);
  const sysCurvePath = Array.from({ length: 20 }, (_, i) => {
    const q = (i / 19) * Math.min(1.42, flowQ * 1.25);
    const p = Math.min(235, kSys * q * q);
    return `${i === 0 ? "M" : "L"} ${mapX(q).toFixed(1)} ${mapY(p).toFixed(1)}`;
  }).join(" ");

  const gapHalf = Math.max(5, ((100 - blockage) / 100) * 38);

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Visualisasi Interaktif M1: Kesan Rintangan Sistem (Damper Salur Keluar)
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
        {/* Rajah Duktus Terbuka (Inlet -> Kipas -> Damper Salur Keluar -> Outlet) */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <svg viewBox="0 0 290 135" className="h-36 w-full">
            {/* Dinding Duktus Atas & Bawah (Terbuka di kiri & kanan) */}
            <rect x="24" y="24" width="234" height="82" fill="#F8FAFC" />
            <line x1="20" y1="24" x2="260" y2="24" stroke="#334155" strokeWidth="3" />
            <line x1="20" y1="106" x2="260" y2="106" stroke="#334155" strokeWidth="3" />

            {/* Label Inlet & Outlet */}
            <text x="12" y="16" className="fill-blue-700 text-[8.5px] font-bold">
              INLET →
            </text>
            <text x="278" y="16" textAnchor="end" className="fill-slate-600 text-[8.5px] font-bold">
              OUTLET →
            </text>

            {/* Kipas di x=80 */}
            <rect x="74" y="49" width="12" height="32" fill="#0F172A" rx="3" />
            <line x1="80" y1="27" x2="80" y2="49" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
            <line x1="80" y1="81" x2="80" y2="103" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
            <text x="80" y="122" textAnchor="middle" className="fill-slate-700 text-[9px] font-bold">
              Kipas 400mm
            </text>

            {/* Aliran Udara Masuk & Keluar Melalui Bukaan Damper */}
            <g stroke={isStall ? "#EF4444" : "#2563EB"} strokeWidth={Math.max(1.3, 3.0 - blockage / 45)} fill="none">
              {/* Garisan tengah lurus terus keluar */}
              <line x1="14" y1="65" x2="266" y2="65" strokeDasharray="6 4" />
              {/* Garisan atas menumpu ke bukaan damper */}
              <path d={`M 14 40 L 145 40 Q 185 40 205 ${65 - gapHalf * 0.5} L 266 ${65 - gapHalf * 0.5}`} strokeDasharray="6 4" />
              {/* Garisan bawah menumpu ke bukaan damper */}
              <path d={`M 14 90 L 145 90 Q 185 90 205 ${65 + gapHalf * 0.5} L 266 ${65 + gapHalf * 0.5}`} strokeDasharray="6 4" />
            </g>
            <polygon points="266,62 274,65 266,68" fill={isStall ? "#EF4444" : "#2563EB"} />

            {/* Damper / Sekatan di Salur Keluar (Downstream x=205) */}
            <rect x="200" y="25" width="10" height={40 - gapHalf} fill="#F59E0B" />
            <rect x="200" y={65 + gapHalf} width="10" height={40 - gapHalf} fill="#F59E0B" />
            <text x="205" y="122" textAnchor="middle" className="fill-amber-700 text-[9px] font-bold">
              Damper ({blockage}% Tutup)
            </text>
          </svg>
        </div>

        {/* Mini Graf Fan Curve vs System Curve (Persilangan Tepat) */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <svg viewBox="0 0 240 140" className="h-36 w-full">
            {/* Paksi */}
            <line x1="32" y1="120" x2="222" y2="120" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="32" y1="14" x2="32" y2="120" stroke="#94A3B8" strokeWidth="1.5" />
            <text x="127" y="135" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">
              Kadar Aliran Q (m³/s)
            </text>
            <text x="12" y="68" textAnchor="middle" transform="rotate(-90 12 68)" className="fill-slate-500 text-[9px] font-semibold">
              ΔPs (Pa)
            </text>

            {/* Zon Stall (Q < 0.55) */}
            <rect x="32" y="14" width={mapX(0.55) - 32} height="106" fill="#FEE2E2" opacity="0.55" />
            <text x={(32 + mapX(0.55)) / 2} y="25" textAnchor="middle" className="fill-red-600 text-[8px] font-bold">
              STALL
            </text>

            {/* Fan Curve (Biru) */}
            <path d={fanCurvePath} fill="none" stroke="#2563EB" strokeWidth="2.5" />

            {/* System Curve (Oren) */}
            <path d={sysCurvePath} fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 2" />

            {/* Titik Operasi Tepat pada Persilangan */}
            <circle cx={opX} cy={opY} r="5.5" fill={isStall ? "#DC2626" : "#059669"} stroke="#FFF" strokeWidth="2" />
            <text
              x={opX > 145 ? opX - 8 : opX + 8}
              y={opY < 32 ? opY + 14 : opY - 8}
              textAnchor={opX > 145 ? "end" : "start"}
              className="fill-slate-900 text-[9px] font-bold"
            >
              ({flowQ} m³/s, {pressurePa} Pa)
            </text>
          </svg>
        </div>
      </div>

      {/* Kawalan Slider */}
      <div className="mt-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/80">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">Seret Tahap Sekatan Damper (Rintangan Salur Keluar):</span>
          <span className="font-mono font-bold text-blue-700">{blockage}% Tutup</span>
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
              {isStall ? "Zon Stall (Tak Stabil)" : "Seimbang"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   M2: Visualisasi Persamaan Euler & Pusaran (Swirl + Stator Jelas)
   ========================================================= */
function VisualM2EulerSwirl() {
  const [rpm, setRpm] = useState(1450);
  const [hasStator, setHasStator] = useState(true);

  const omega = (2 * Math.PI * rpm) / 60;
  const uMid = omega * 0.135;
  const vTheta2 = 0.42 * uMid;
  const deltaH0 = uMid * vTheta2; // J/kg
  const deltaPtIdeal = 1.184 * deltaH0;
  const swirlAmp = Math.min(22, Math.round((rpm / 2400) * 20));

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Visualisasi Interaktif M2: Aliran Masuk, Pusaran (Swirl) & Fungsi Stator
          </h3>
        </div>
        <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
          <input
            type="checkbox"
            checked={hasStator}
            onChange={(e) => setHasStator(e.target.checked)}
            className="accent-emerald-600"
          />
          Pasang Bilah Stator (Pemulihan Swirl)
        </label>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <svg viewBox="0 0 500 165" className="h-44 w-full">
          {/* Dinding Duktus */}
          <rect x="20" y="26" width="460" height="106" fill="#F8FAFC" />
          <line x1="16" y1="26" x2="484" y2="26" stroke="#334155" strokeWidth="3" />
          <line x1="16" y1="132" x2="484" y2="132" stroke="#334155" strokeWidth="3" />

          {/* 1. Aliran Masuk Lurus (V_theta1 = 0) */}
          {[46, 79, 112].map((y, i) => (
            <g key={i}>
              <line x1="28" y1={y} x2="140" y2={y} stroke="#2563EB" strokeWidth="2.2" />
              <polygon points={`140,${y - 3.5} 148,${y} 140,${y + 3.5}`} fill="#2563EB" />
            </g>
          ))}
          <text x="85" y="18" textAnchor="middle" className="fill-blue-700 text-[10px] font-bold">
            1. Masuk Lurus (Vθ₁ = 0)
          </text>

          {/* 2. Rotor Berputar */}
          <rect x="156" y="58" width="22" height="42" fill="#0F172A" rx="4" />
          {/* Bilah Rotor Atas & Bawah */}
          <path d="M 162 29 L 172 29 L 170 58 L 164 58 Z" fill="#64748B" stroke="#334155" strokeWidth="1" />
          <path d="M 164 100 L 170 100 L 172 129 L 162 129 Z" fill="#64748B" stroke="#334155" strokeWidth="1" />
          <text x="167" y="150" textAnchor="middle" className="fill-slate-800 text-[9.5px] font-bold">
            ROTOR ({rpm} RPM)
          </text>

          {/* 3. Aliran Berpusar (Swirl) antara Rotor dan Stator */}
          {[46, 79, 112].map((y, i) => (
            <g key={i}>
              <path
                d={`M 184 ${y} Q 218 ${y + swirlAmp} 252 ${y - swirlAmp * 0.45} T 292 ${y}`}
                fill="none"
                stroke="#7C3AED"
                strokeWidth="2.3"
              />
              <polygon points={`290,${y - 3.5} 298,${y} 290,${y + 3.5}`} fill="#7C3AED" />
            </g>
          ))}
          <text x="238" y="18" textAnchor="middle" className="fill-violet-700 text-[10px] font-bold">
            2. Pusaran Swirl (Vθ₂ = {vTheta2.toFixed(1)} m/s)
          </text>

          {/* 4. Stator (Bilah Pemandu Pegun Melengkung) */}
          {hasStator ? (
            <>
              {/* Zon Stator dengan bilah melengkung pegun yang jelas */}
              <rect x="304" y="28" width="34" height="102" fill="#ECFDF5" stroke="#10B981" strokeWidth="1" strokeDasharray="3 2" />
              {[42, 66, 92, 116].map((y, i) => (
                <path
                  key={i}
                  d={`M 308 ${y + 5} Q 320 ${y - 4} 334 ${y}`}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              ))}
              <text x="321" y="150" textAnchor="middle" className="fill-emerald-700 text-[9.5px] font-bold">
                STATOR (PEGUN)
              </text>

              {/* Aliran Keluar Lurus selepas Stator */}
              {[46, 79, 112].map((y, i) => (
                <g key={i}>
                  <line x1="346" y1={y} x2="466" y2={y} stroke="#059669" strokeWidth="2.3" />
                  <polygon points={`466,${y - 3.5} 474,${y} 466,${y + 3.5}`} fill="#059669" />
                </g>
              ))}
              <text x="410" y="18" textAnchor="middle" className="fill-emerald-700 text-[10px] font-bold">
                3. Aliran Diluruskan (+Tekanan Statik)
              </text>
            </>
          ) : (
            <>
              {[46, 79, 112].map((y, i) => (
                <path
                  key={i}
                  d={`M 298 ${y} Q 345 ${y + swirlAmp * 1.1} 390 ${y - swirlAmp * 0.6} T 470 ${y}`}
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="2.1"
                  strokeDasharray="6 3"
                />
              ))}
              <text x="395" y="18" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
                3. Swirl Terbazir (Tiada Stator)
              </text>
              <text x="395" y="150" textAnchor="middle" className="fill-slate-400 text-[9px] font-semibold">
                (Tiada Stator Dipasang)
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
   M3: Makmal Mini Bilah Tanpa Twist vs Auto-Twist (Sudut Tepat)
   ========================================================= */
function VisualM3TwistLab() {
  const [autoTwist, setAutoTwist] = useState(false);

  const stations = [
    { name: "Pangkal (30% r)", u: 12.1, vz: 9.1, phi: 36.8 },
    { name: "Tengah (60% r)", u: 20.5, vz: 9.1, phi: 23.9 },
    { name: "Hujung (90% r)", u: 28.8, vz: 9.1, phi: 17.5 },
  ];

  // Semua sudut (phi dan beta) dilukis secara trigonometri tepat melalui pusat (cx, cy)
  const cx = 95;
  const cy = 62;
  const lineLen = 58;

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Visualisasi Interaktif M3: Sudut Aliran (φ) vs Sudut Bilah (β)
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
          const isBad = alpha < 0 || alpha > 11.0;

          // Trigonometri tepat untuk garisan aliran relatif W pada sudut phi (dari atas-kiri ke bawah-kanan)
          const phiRad = (st.phi * Math.PI) / 180;
          const wx1 = cx - lineLen * Math.cos(phiRad);
          const wy1 = cy - lineLen * Math.sin(phiRad);
          const wx2 = cx + lineLen * Math.cos(phiRad);
          const wy2 = cy + lineLen * Math.sin(phiRad);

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
                  α = {alpha > 0 ? `+${alpha}` : alpha}°
                </span>
              </div>

              <svg viewBox="0 0 190 116" className="my-2 h-28 w-full">
                {/* Satah Putaran (Garis rujukan U = 0°) */}
                <line x1="14" y1={cy} x2="176" y2={cy} stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="3 3" />
                <text x="174" y={cy - 4} textAnchor="end" className="fill-slate-400 text-[8px] font-semibold">
                  Satah U (0°)
                </text>

                {/* Profil Aerofoil NACA (Leading Edge bulat di kiri, Trailing Edge tajam di kanan) diputar tepat β° */}
                <g transform={`translate(${cx}, ${cy}) rotate(${beta})`}>
                  <path
                    d="M -36,0 C -36,-7 -18,-9 2,-5 C 18,-2 30,0 38,0 C 30,2 14,4 -8,4 C -24,4 -36,5 -36,0 Z"
                    fill={isBad ? "rgba(252, 165, 165, 0.75)" : "rgba(147, 197, 253, 0.75)"}
                    stroke={isBad ? "#DC2626" : "#2563EB"}
                    strokeWidth="1.8"
                  />
                  {/* Garis kord bilah */}
                  <line x1="-42" y1="0" x2="42" y2="0" stroke={isBad ? "#DC2626" : "#1D4ED8"} strokeWidth="1" strokeDasharray="2 2" />
                </g>

                {/* Garis Aliran Relatif W pada sudut tepat φ° melalui pusat yang sama */}
                <line
                  x1={wx1}
                  y1={wy1}
                  x2={wx2}
                  y2={wy2}
                  stroke="#7C3AED"
                  strokeWidth="2"
                  strokeDasharray="5 3"
                />
                <circle cx={wx1} cy={wy1} r="2.5" fill="#7C3AED" />
                <text x={Math.max(18, wx1 - 2)} y={Math.max(12, wy1 - 5)} className="fill-violet-700 text-[8.5px] font-bold">
                  W (φ={st.phi}°)
                </text>

                {isBad && (
                  <text x="95" y="109" textAnchor="middle" className="fill-red-600 text-[9px] font-bold">
                    {alpha < 0 ? "Aliran hentam belakang bilah (α negatif!)" : "α terlalu tinggi (Hampir Stall!)"}
                  </text>
                )}
              </svg>

              <div className="flex justify-between border-t border-slate-100 pt-1.5 text-[10px] text-slate-600">
                <span>U = {st.u} m/s</span>
                <span className="text-violet-700 font-semibold">φ = {st.phi}°</span>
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
   M4: 3-Tab Masterclass Interaktif
   Tab 1: Anatomi Fan Curve & Lengkung Kecekapan (BEP)
   Tab 2: Perangkap Kipas Terlebih Besar (400 mm vs 600 mm -> Stall)
   Tab 3: Kesan Ubah RPM (Fan Laws N1 -> N2)
   ========================================================= */
function VisualM4FanLaws() {
  const [activeTab, setActiveTab] = useState<"anatomy" | "oversized" | "fanlaws">("anatomy");
  const [selectedZone, setSelectedZone] = useState<"shutoff" | "stall" | "bep" | "freedelivery">("bep");
  const [fanChoice, setFanChoice] = useState<"right" | "oversized">("oversized");
  const [rpmRatio, setRpmRatio] = useState(1.25);

  // --- TAB 1: ANATOMI FAN CURVE + LENGKUNG KECEKAPAN ---
  const zones = {
    shutoff: {
      title: "1. Titik Shut-off (Q = 0)",
      badge: "Duktus Tertutup Penuh",
      color: "text-slate-700 bg-slate-100",
      desc: "Berlaku apabila damper ditutup 100%. Tiada aliran udara keluar, kecekapan = 0%, dan semua tenaga motor bertukar menjadi haba dan gelora di dalam kipas.",
    },
    stall: {
      title: "2. Zon Stall (Tidak Stabil)",
      badge: "Zon Bahaya / Bergetar",
      color: "text-red-700 bg-red-100",
      desc: "Kawasan lekukan di sebelah kiri puncak tekanan. Kerana aliran Q terlalu rendah, halaju paksi Vz jatuh → sudut serangan α melepasi 13.5° → aliran terpisah daripada bilah, menyebabkan getaran kuat dan bunyi berdengung.",
    },
    bep: {
      title: "3. Zon Operasi Stabil & BEP",
      badge: "Kecekapan Maksimum (η maks)",
      color: "text-emerald-700 bg-emerald-100",
      desc: "Perhatikan garis hijau putus-putus (Kecekapan η) memuncak tepat di sini! Best Efficiency Point (BEP) ialah titik terbaik di mana kipas menghasilkan aliran & tekanan sasaran dengan penggunaan tenaga paling rendah dan senyap.",
    },
    freedelivery: {
      title: "4. Titik Free Delivery (ΔPs = 0)",
      badge: "Tiada Rintangan Duktus",
      color: "text-blue-700 bg-blue-100",
      desc: "Kipas meniup ke ruang terbuka tanpa sebarang duktus atau penapis. Kadar aliran (Q) adalah maksimum, tetapi tekanan statik = 0 Pa dan kecekapan statik jatuh ke 0%.",
    },
  };

  const getAxialCurve = (q: number) => {
    if (q < 0.55) {
      return 172 + 40 * Math.sin(((q - 0.18) / 0.37) * (Math.PI / 2));
    }
    const norm = (q - 0.55) / (1.5 - 0.55);
    return 212 - 212 * Math.pow(norm, 1.5);
  };

  // Lengkung kecekapan (memuncak ~78% pada Q = 1.0 m3/s)
  const getEffCurve = (q: number) => {
    const val = 78 * Math.sin((q / 1.5) * Math.PI) * Math.pow(q / 1.0, 0.35);
    return Math.max(0, Math.min(82, val));
  };

  const mapX1 = (q: number) => 36 + (q / 1.6) * 204;
  const mapY1 = (p: number) => 128 - (p / 250) * 110;
  const mapEffY1 = (eff: number) => 128 - (eff / 100) * 105;

  const axialPath = Array.from({ length: 32 }, (_, i) => {
    const q = (i / 31) * 1.5;
    return `${i === 0 ? "M" : "L"} ${mapX1(q).toFixed(1)} ${mapY1(Math.max(0, getAxialCurve(q))).toFixed(1)}`;
  }).join(" ");

  const effPath = Array.from({ length: 32 }, (_, i) => {
    const q = (i / 31) * 1.5;
    return `${i === 0 ? "M" : "L"} ${mapX1(q).toFixed(1)} ${mapEffY1(getEffCurve(q)).toFixed(1)}`;
  }).join(" ");

  // --- TAB 2: KIPAS TEPAT (400mm) VS TERLEBIH BESAR (600mm) ---
  // Paksi Q: 0..2.8 m3/s, Paksi P: 0..380 Pa
  const mapXOv = (q: number) => 36 + (q / 2.8) * 214;
  const mapYOv = (p: number) => 128 - (p / 380) * 110;

  // System Curve Duktus 400mm yang sama: ΔP = 160 * Q^2
  const sysPathOv = Array.from({ length: 24 }, (_, i) => {
    const q = (i / 23) * 1.52;
    const p = 160 * q * q;
    if (p > 370) return "";
    return `${i === 0 ? "M" : "L"} ${mapXOv(q).toFixed(1)} ${mapYOv(p).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(" ");

  // Fan Curve 400 mm (Tepat): puncak pada Q=0.55 (212 Pa), BEP pada Q=1.0 (160 Pa)
  const curve400Path = Array.from({ length: 26 }, (_, i) => {
    const q = (i / 25) * 1.5;
    const p = Math.max(0, getAxialCurve(q));
    return `${i === 0 ? "M" : "L"} ${mapXOv(q).toFixed(1)} ${mapYOv(p).toFixed(1)}`;
  }).join(" ");

  // Fan Curve 600 mm (Terlebih Besar): puncak pada Q=1.45 (320 Pa), stall untuk Q < 1.45, BEP pada Q=2.1
  const getCurve600 = (q: number) => {
    if (q < 1.45) {
      return 245 + 75 * Math.sin(((q - 0.5) / 0.95) * (Math.PI / 2));
    }
    const norm = (q - 1.45) / (2.7 - 1.45);
    return 320 - 320 * Math.pow(norm, 1.5);
  };
  const curve600Path = Array.from({ length: 30 }, (_, i) => {
    const q = (i / 29) * 2.7;
    const p = Math.max(0, getCurve600(q));
    return `${i === 0 ? "M" : "L"} ${mapXOv(q).toFixed(1)} ${mapYOv(p).toFixed(1)}`;
  }).join(" ");

  // Titik persilangan:
  // 400mm -> (1.00 m3/s, 160 Pa) - Stabil (BEP)
  // 600mm -> (1.32 m3/s, 279 Pa) - Terperangkap dalam Zon Stall 600mm (Q < 1.45)!
  const op400X = mapXOv(1.0);
  const op400Y = mapYOv(160);
  const op600X = mapXOv(1.32);
  const op600Y = mapYOv(279);

  // --- TAB 3: FAN LAWS (N1 -> N2) ---
  const qRatio = rpmRatio;
  const pRatio = Math.pow(rpmRatio, 2);
  const powerRatio = Math.pow(rpmRatio, 3);
  const newRpm = Math.round(1450 * rpmRatio);

  const mapX2 = (q: number) => 36 + (q / 2.1) * 204;
  const mapY2 = (p: number) => 126 - (p / 460) * 110;

  const buildFanCurve = (scaleN: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 22; i++) {
      const qBase = 0.25 + (i / 22) * 1.35;
      const pBase = Math.max(0, 240 - 80 * qBase * qBase);
      const q = qBase * scaleN;
      const p = pBase * scaleN * scaleN;
      if (q <= 2.08 && p <= 455) {
        pts.push(`${pts.length === 0 ? "M" : "L"} ${mapX2(q).toFixed(1)} ${mapY2(p).toFixed(1)}`);
      }
    }
    return pts.join(" ");
  };

  const curveN1 = buildFanCurve(1.0);
  const curveN2 = buildFanCurve(rpmRatio);

  const bep1X = mapX2(1.0);
  const bep1Y = mapY2(160);
  const bep2X = mapX2(1.0 * qRatio);
  const bep2Y = mapY2(160 * pRatio);

  const sysPath = Array.from({ length: 24 }, (_, i) => {
    const q = (i / 23) * 1.65;
    const p = 160 * q * q;
    if (p > 450) return "";
    return `${i === 0 ? "M" : "L"} ${mapX2(q).toFixed(1)} ${mapY2(p).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(" ");

  const qPct = Math.round((qRatio - 1) * 100);
  const pwrPct = Math.round((powerRatio - 1) * 100);
  let narrativeText =
    "Pada kelajuan asal 1450 RPM, kipas beroperasi tepat pada titik BEP (1.00 m³/s, 160 Pa, 280 W).";
  if (rpmRatio > 1.001) {
    narrativeText = `Menaikkan kelajuan sebanyak +${qPct}% hanya menambah aliran +${qPct}%, tetapi melonjakkan kuasa motor sebanyak +${pwrPct}%!`;
  } else if (rpmRatio < 0.999) {
    narrativeText = `Memperlahankan kelajuan sebanyak ${qPct}% mengurangkan aliran ${qPct}%, tetapi menjimatkan kuasa motor sebanyak ${Math.abs(pwrPct)}% (prinsip penjimatan VFD).`;
  }

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      {/* Header + 3-Tab Switcher */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Makmal Graf M4: Fan Curve, Kipas Terlebih Besar &amp; Fan Laws
          </h3>
        </div>
        <div className="flex flex-wrap rounded-xl bg-white p-1 ring-1 ring-slate-200">
          <button
            onClick={() => setActiveTab("anatomy")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              activeTab === "anatomy"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            1. Anatomi &amp; BEP
          </button>
          <button
            onClick={() => setActiveTab("oversized")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              activeTab === "oversized"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            2. Kipas Terlebih Besar
          </button>
          <button
            onClick={() => setActiveTab("fanlaws")}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              activeTab === "fanlaws"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            3. Fan Laws (RPM)
          </button>
        </div>
      </div>

      {/* TAB 1: ANATOMI FAN CURVE & LENGKUNG KECEKAPAN */}
      {activeTab === "anatomy" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-1 flex justify-center gap-4 text-[10px] font-semibold text-slate-600">
              <span className="flex items-center gap-1">
                <span className="inline-block h-0.5 w-3.5 bg-blue-600" />
                Tekanan (ΔPs)
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-emerald-600" />
                Kecekapan (η%)
              </span>
            </div>
            <svg viewBox="0 0 265 152" className="h-48 w-full">
              <rect
                x={mapX1(0.05)}
                y="16"
                width={mapX1(0.55) - mapX1(0.05)}
                height="112"
                fill="#FEE2E2"
                opacity={selectedZone === "stall" ? 0.85 : 0.45}
                onClick={() => setSelectedZone("stall")}
                className="cursor-pointer"
              />
              <text x={(mapX1(0.05) + mapX1(0.55)) / 2} y="28" textAnchor="middle" className="fill-red-700 text-[8px] font-extrabold">
                ZON STALL
              </text>

              <rect
                x={mapX1(0.76)}
                y="16"
                width={mapX1(1.22) - mapX1(0.76)}
                height="112"
                fill="#D1FAE5"
                opacity={selectedZone === "bep" ? 0.85 : 0.45}
                onClick={() => setSelectedZone("bep")}
                className="cursor-pointer"
              />
              <text x={(mapX1(0.76) + mapX1(1.22)) / 2} y="28" textAnchor="middle" className="fill-emerald-700 text-[8px] font-extrabold">
                ZON BEP
              </text>

              {/* Paksi Kiri (ΔPs) & Kanan (η%) */}
              <line x1="36" y1="128" x2="242" y2="128" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="36" y1="16" x2="36" y2="128" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="242" y1="16" x2="242" y2="128" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />

              <text x="139" y="145" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">
                Kadar Aliran Q (m³/s)
              </text>
              <text x="13" y="72" textAnchor="middle" transform="rotate(-90 13 72)" className="fill-blue-700 text-[8.5px] font-semibold">
                Tekanan ΔPs (Pa)
              </text>
              <text x="256" y="72" textAnchor="middle" transform="rotate(90 256 72)" className="fill-emerald-700 text-[8.5px] font-semibold">
                Kecekapan η (%)
              </text>

              {/* Lengkung Kecekapan (Hijau Putus-putus) */}
              <path d={effPath} fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="4 3" />

              {/* Lengkung Tekanan Kipas (Biru) */}
              <path d={axialPath} fill="none" stroke="#2563EB" strokeWidth="2.8" />

              {/* 4 Titik Penanda */}
              <circle cx={mapX1(0)} cy={mapY1(getAxialCurve(0))} r={selectedZone === "shutoff" ? 6.5 : 4.5} fill="#334155" stroke="#FFF" strokeWidth="1.8" onClick={() => setSelectedZone("shutoff")} className="cursor-pointer" />
              <circle cx={mapX1(0.32)} cy={mapY1(getAxialCurve(0.32))} r={selectedZone === "stall" ? 6.5 : 4.5} fill="#DC2626" stroke="#FFF" strokeWidth="1.8" onClick={() => setSelectedZone("stall")} className="cursor-pointer" />
              <circle cx={mapX1(1.0)} cy={mapY1(getAxialCurve(1.0))} r={selectedZone === "bep" ? 6.5 : 4.5} fill="#059669" stroke="#FFF" strokeWidth="1.8" onClick={() => setSelectedZone("bep")} className="cursor-pointer" />
              <circle cx={mapX1(1.5)} cy={mapY1(0)} r={selectedZone === "freedelivery" ? 6.5 : 4.5} fill="#2563EB" stroke="#FFF" strokeWidth="1.8" onClick={() => setSelectedZone("freedelivery")} className="cursor-pointer" />
            </svg>
          </div>

          <div className="flex flex-col justify-between gap-3">
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: "shutoff", label: "1. Shut-off (Q=0)" },
                  { id: "stall", label: "2. Zon Stall" },
                  { id: "bep", label: "3. Zon Stabil (BEP)" },
                  { id: "freedelivery", label: "4. Free Delivery" },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => setSelectedZone(btn.id)}
                  className={`rounded-xl border px-2.5 py-2 text-left text-[11px] font-bold transition ${
                    selectedZone === btn.id
                      ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="flex-1 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900">{zones[selectedZone].title}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${zones[selectedZone].color}`}>
                  {zones[selectedZone].badge}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{zones[selectedZone].desc}</p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PERANGKAP KIPAS TERLEBIH BESAR (400mm vs 600mm) */}
      {activeTab === "oversized" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-3">
            <div className="mb-1 flex justify-center gap-3 text-[10px] font-semibold text-slate-600">
              <span className="flex items-center gap-1">
                <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-amber-500" />
                System Curve Duktus
              </span>
              <span className="flex items-center gap-1">
                <span className={`inline-block h-0.5 w-3.5 ${fanChoice === "right" ? "bg-emerald-600" : "bg-red-600"}`} />
                {fanChoice === "right" ? "Kipas 400 mm" : "Kipas 600 mm"}
              </span>
            </div>

            <svg viewBox="0 0 265 152" className="h-48 w-full">
              {/* Lorekan Zon Stall bergantung pada kipas yang dipilih */}
              <rect
                x="36"
                y="16"
                width={(fanChoice === "right" ? mapXOv(0.55) : mapXOv(1.45)) - 36}
                height="112"
                fill="#FEE2E2"
                opacity="0.6"
              />
              <text
                x={(36 + (fanChoice === "right" ? mapXOv(0.55) : mapXOv(1.45))) / 2}
                y="28"
                textAnchor="middle"
                className="fill-red-700 text-[8px] font-extrabold"
              >
                ZON STALL ({fanChoice === "right" ? "400mm" : "600mm"})
              </text>

              <line x1="36" y1="128" x2="252" y2="128" stroke="#94A3B8" strokeWidth="1.5" />
              <line x1="36" y1="16" x2="36" y2="128" stroke="#94A3B8" strokeWidth="1.5" />
              <text x="144" y="145" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">
                Kadar Aliran Q (m³/s)
              </text>
              <text x="13" y="72" textAnchor="middle" transform="rotate(-90 13 72)" className="fill-slate-500 text-[9px] font-semibold">
                ΔPs (Pa)
              </text>

              {/* System Curve Duktus yang sama */}
              <path d={sysPathOv} fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeDasharray="4 3" />

              {fanChoice === "right" ? (
                <>
                  <path d={curve400Path} fill="none" stroke="#059669" strokeWidth="2.8" />
                  <circle cx={op400X} cy={op400Y} r="5.5" fill="#059669" stroke="#FFF" strokeWidth="2" />
                  <text x={op400X + 8} y={op400Y + 4} className="fill-emerald-800 text-[8.5px] font-bold">
                    BEP Stabil (1.0 m³/s)
                  </text>
                </>
              ) : (
                <>
                  <path d={curve400Path} fill="none" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
                  <path d={curve600Path} fill="none" stroke="#DC2626" strokeWidth="2.8" />
                  <circle cx={op600X} cy={op600Y} r="6" fill="#DC2626" stroke="#FFF" strokeWidth="2" />
                  <text x={op600X + 8} y={op600Y + 14} className="fill-red-700 text-[8.5px] font-extrabold">
                    TERPERANGKAP STALL!
                  </text>
                </>
              )}
            </svg>
          </div>

          <div className="flex flex-col justify-between gap-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setFanChoice("right")}
                className={`rounded-xl border p-2.5 text-left text-xs font-bold transition ${
                  fanChoice === "right"
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-emerald-50"
                }`}
              >
                ✓ Kipas Tepat (400 mm)
              </button>
              <button
                onClick={() => setFanChoice("oversized")}
                className={`rounded-xl border p-2.5 text-left text-xs font-bold transition ${
                  fanChoice === "oversized"
                    ? "border-red-600 bg-red-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-red-50"
                }`}
              >
                ✗ Terlebih Besar (600 mm)
              </button>
            </div>

            <div className="flex-1 rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-700">
              {fanChoice === "right" ? (
                <>
                  <p className="font-extrabold text-emerald-700">Padanan Sempurna (BEP):</p>
                  <p className="mt-1.5">
                    System Curve duktus memotong lengkung kipas 400 mm tepat di sebelah kanan puncak (zon hijau). Halaju paksi <strong>Vz ≈ 9.1 m/s</strong> mengekalkan sudut serangan <strong>α ≈ 5°</strong> — operasi lancar, senyap dan cekap.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-extrabold text-red-700">Mengapa Kipas 600 mm Mengalami Stall?</p>
                  <p className="mt-1.5">
                    Kipas 600 mm direka untuk aliran besar (~2.1 m³/s). Apabila dipaksa meniup ke dalam duktus sempit, aliran tercekik pada ~1.3 m³/s. Halaju paksi <strong>Vz jatuh mendadak</strong> → sudut aliran <strong>φ mengecil</strong> → sudut serangan <strong>α = β − φ melonjak melepasi 13.5°</strong>! Aliran terpisah dan kipas bergetar kuat.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: KESAN UBAH RPM (FAN LAWS) */}
      {activeTab === "fanlaws" && (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-3">
              <div className="mb-1.5 flex flex-wrap items-center justify-center gap-3 text-[10px] font-semibold text-slate-600">
                <span className="flex items-center gap-1">
                  <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-amber-500" />
                  System Curve
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block h-0.5 w-3.5 border-t-2 border-dashed border-slate-400" />
                  Fan Curve N₁
                </span>
                <span className="flex items-center gap-1">
                  <span className="inline-block h-0.5 w-3.5 bg-blue-600" />
                  Fan Curve N₂
                </span>
              </div>

              <svg viewBox="0 0 255 148" className="h-44 w-full">
                <rect x="36" y="14" width={mapX2(0.55) - 36} height="112" fill="#FEE2E2" opacity="0.5" />
                <text x={(36 + mapX2(0.55)) / 2} y="25" textAnchor="middle" className="fill-red-600 text-[7.5px] font-bold">
                  STALL
                </text>

                <line x1="36" y1="126" x2="242" y2="126" stroke="#94A3B8" strokeWidth="1.5" />
                <line x1="36" y1="14" x2="36" y2="126" stroke="#94A3B8" strokeWidth="1.5" />
                <text x="138" y="143" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">
                  Kadar Aliran Q (m³/s)
                </text>
                <text x="13" y="70" textAnchor="middle" transform="rotate(-90 13 70)" className="fill-slate-500 text-[9px] font-semibold">
                  ΔPs (Pa)
                </text>

                <path d={sysPath} fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 3" />
                <path d={curveN1} fill="none" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 3" />
                <path d={curveN2} fill="none" stroke="#2563EB" strokeWidth="2.6" />

                <circle cx={bep1X} cy={bep1Y} r="4.5" fill="#64748B" stroke="#FFF" strokeWidth="1.5" />
                <text x={bep1X + 7} y={bep1Y + 12} className="fill-slate-600 text-[8px] font-bold">
                  N₁ (1450)
                </text>

                <circle cx={bep2X} cy={bep2Y} r="5.5" fill="#2563EB" stroke="#FFF" strokeWidth="2" />
                <text
                  x={bep2X > 175 ? bep2X - 8 : bep2X + 8}
                  y={bep2Y < 28 ? bep2Y + 14 : bep2Y - 7}
                  textAnchor={bep2X > 175 ? "end" : "start"}
                  className="fill-blue-700 text-[8.5px] font-bold"
                >
                  N₂ ({newRpm} RPM)
                </text>
              </svg>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Kelajuan Baharu (N₂):</span>
                  <span className="font-mono font-bold text-blue-700">
                    {newRpm} RPM ({rpmRatio.toFixed(2)}×)
                  </span>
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
              </div>

              <div className="mt-4 space-y-3">
                {[
                  { label: "Aliran (Q ∝ N)", val: qRatio, unit: `${(1.0 * qRatio).toFixed(2)} m³/s`, color: "bg-blue-500" },
                  { label: "Tekanan (ΔP ∝ N²)", val: pRatio, unit: `${Math.round(160 * pRatio)} Pa`, color: "bg-indigo-500" },
                  { label: "Kuasa Motor (P ∝ N³)", val: powerRatio, unit: `${Math.round(280 * powerRatio)} W`, color: powerRatio > 1.7 ? "bg-red-500" : "bg-amber-500" },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="font-medium text-slate-700">{bar.label}</span>
                      <span className="font-mono font-bold text-slate-900">
                        {bar.val.toFixed(2)}× ({bar.unit})
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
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

          <div className="mt-3 rounded-xl border border-blue-200/80 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800">
            <span className="mr-1.5 text-blue-700">Inti Pati:</span>
            {narrativeText}
          </div>
        </>
      )}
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
   M6: Rajah Bilah & 7 Stesen Jejari (BEMT ke SolidWorks Loft)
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
          Visualisasi Interaktif M6: Rajah Bilah & Hirisan 7 Stesen Jejari (BEMT → CAD)
        </h3>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-2">
        {/* Rajah SVG Bilah Sebenar dengan 7 Stesen Boleh Klik */}
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <svg viewBox="0 0 260 220" className="h-56 w-full">
            {/* Paksi Jejari r */}
            <line x1="28" y1="188" x2="28" y2="18" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="14" y="105" textAnchor="middle" transform="rotate(-90 14 105)" className="fill-slate-500 text-[9px] font-bold">
              Jejari r (70 mm → 200 mm)
            </text>

            {/* Hab Rotor di Bawah */}
            <path d="M 65 186 Q 145 174 225 186 L 225 210 L 65 210 Z" fill="#1E293B" />
            <text x="145" y="201" textAnchor="middle" className="fill-white text-[9px] font-bold">
              HAB ROTOR (r_hub = 70 mm)
            </text>

            {/* 7 Stesen Hirisan pada Profil Bilah */}
            {stations.map((s, idx) => {
              const yBottom = 180 - idx * 23;
              const yTop = yBottom - 22;
              const halfW = (s.c / 65) * 48;
              const isSelected = idx === activeIdx;

              return (
                <g
                  key={s.id}
                  onClick={() => setActiveIdx(idx)}
                  className="cursor-pointer"
                >
                  <rect
                    x={145 - halfW}
                    y={yTop}
                    width={halfW * 2}
                    height={21}
                    rx="3"
                    fill={isSelected ? "#2563EB" : "#E2E8F0"}
                    stroke={isSelected ? "#1D4ED8" : "#94A3B8"}
                    strokeWidth={isSelected ? "2" : "1"}
                  />
                  <text
                    x="145"
                    y={yTop + 13}
                    textAnchor="middle"
                    className={`text-[8.5px] font-bold ${isSelected ? "fill-white" : "fill-slate-700"}`}
                  >
                    Stesen {s.id} (r={s.r} mm)
                  </text>
                </g>
              );
            })}

            {/* Label Tip */}
            <text x="145" y="13" textAnchor="middle" className="fill-blue-700 text-[8.5px] font-bold">
              HUJUNG BILAH (r_tip = 200 mm)
            </text>
          </svg>
        </div>

        {/* Kad Data & Keratan Stesen Terpilih */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-sm font-extrabold text-slate-900">Stesen #{st.id}</span>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
              Satah Loft SolidWorks
            </span>
          </div>

          {/* Mini Keratan Rentas Aerofoil pada Sudut Twist Stesen */}
          <div className="my-2.5 flex items-center justify-center rounded-lg bg-slate-50 py-1.5 ring-1 ring-slate-200/70">
            <svg viewBox="0 0 180 64" className="h-14 w-44">
              <line x1="15" y1="36" x2="165" y2="36" stroke="#CBD5E1" strokeDasharray="3 3" />
              <g transform={`translate(90, 34) rotate(${st.twist * 0.7})`}>
                <path
                  d="M -34,0 C -34,-6 -16,-8 4,-4 C 18,-1 28,0 34,0 C 26,2 10,3 -8,3 C -22,3 -34,4 -34,0 Z"
                  fill="rgba(37,99,235,0.22)"
                  stroke="#2563EB"
                  strokeWidth="1.8"
                />
              </g>
              <text x="165" y="14" textAnchor="end" className="fill-blue-700 text-[9px] font-bold">
                Twist β = {st.twist}°
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-slate-50 p-2">
              <span className="block text-[10px] text-slate-500">Jejari (r)</span>
              <span className="font-mono font-bold text-slate-900">{st.r} mm</span>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <span className="block text-[10px] text-slate-500">Kord (c)</span>
              <span className="font-mono font-bold text-slate-900">{st.c} mm</span>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <span className="block text-[10px] text-slate-500">Tujahan Elemen (dT)</span>
              <span className="font-mono font-bold text-emerald-700">{st.dT} N</span>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <span className="block text-[10px] text-slate-500">Tork Elemen (dQ)</span>
              <span className="font-mono font-bold text-indigo-700">{st.dQ} N·m</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   M7: Visualisasi Kebocoran Hujung (Tip Leakage Vortex — Besar & Jelas)
   ========================================================= */
function VisualM7TipLeakage() {
  const [clearance, setClearance] = useState(2.5); // mm
  const pressureLossPct = Number((4.5 + clearance * 2.1).toFixed(1));
  const gapPx = 12 + clearance * 5.2; // julat 17px..54px (sangat jelas)

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Visualisasi Interaktif M7: Zum Masuk Celahan Hujung (Tip Clearance)
          </h3>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            clearance > 4.0 ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {clearance > 4.0 ? "Kehilangan Tekanan Tinggi!" : "Julat HVAC Baik (< 4 mm)"}
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <svg viewBox="0 0 460 195" className="h-52 w-full">
          {/* Dinding Duktus Atas (Casing) */}
          <rect x="20" y="14" width="420" height="22" fill="#1E293B" rx="2" />
          <text x="230" y="29" textAnchor="middle" className="fill-white text-[10px] font-bold tracking-wide">
            DINDING DUKTUS / PERUMAH KIPAS (PEGUN)
          </text>

          {/* Zon Sisi Sedutan (Kiri) & Sisi Tekanan (Kanan) */}
          <rect x="20" y="36" width="165" height="145" fill="#EFF6FF" opacity="0.55" />
          <rect x="275" y="36" width="165" height="145" fill="#ECFDF5" opacity="0.55" />

          <text x="95" y="168" textAnchor="middle" className="fill-blue-800 text-[10px] font-bold">
            SISI SEDUTAN (Tekanan Rendah)
          </text>
          <text x="365" y="168" textAnchor="middle" className="fill-emerald-800 text-[10px] font-bold">
            SISI TEKANAN (Tekanan Tinggi)
          </text>

          {/* Hujung Bilah Berputar */}
          <rect
            x="185"
            y={36 + gapPx}
            width="90"
            height={145 - gapPx}
            fill="#94A3B8"
            stroke="#334155"
            strokeWidth="2.5"
            rx="4"
          />
          <text x="230" y={108 + gapPx * 0.4} textAnchor="middle" className="fill-slate-900 text-[11px] font-extrabold">
            HUJUNG BILAH
          </text>
          <text x="230" y={122 + gapPx * 0.4} textAnchor="middle" className="fill-slate-700 text-[9px] font-semibold">
            (Berputar)
          </text>

          {/* Garisan Dimensi Tip Clearance (Merah) */}
          <line x1="295" y1="36" x2="295" y2={36 + gapPx} stroke="#DC2626" strokeWidth="2" />
          <line x1="289" y1="36" x2="301" y2="36" stroke="#DC2626" strokeWidth="2" />
          <line x1="289" y1={36 + gapPx} x2="301" y2={36 + gapPx} stroke="#DC2626" strokeWidth="2" />
          <text x="307" y={36 + gapPx / 2 + 3} className="fill-red-700 text-[10px] font-extrabold">
            Tip Clearance = {clearance.toFixed(1)} mm
          </text>

          {/* Aliran Bocor (Tip Leakage Flow) dari Kanan (Tinggi) ke Kiri (Rendah) */}
          <path
            d={`M 335 95 Q 295 ${36 + gapPx / 2} 230 ${36 + gapPx / 2} Q 160 ${36 + gapPx / 2} 130 92`}
            fill="none"
            stroke="#DC2626"
            strokeWidth={Math.min(6, 2.0 + clearance * 0.5)}
            strokeDasharray="7 4"
          />
          <polygon points="124,90 132,99 135,88" fill="#DC2626" />

          {/* Pusaran Vortex di Sisi Sedutan */}
          <circle
            cx="118"
            cy="106"
            r={10 + clearance * 2.2}
            fill="rgba(239, 68, 68, 0.16)"
            stroke="#EF4444"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          <text x="118" y="109" textAnchor="middle" className="fill-red-700 text-[8.5px] font-bold">
            Vortex
          </text>
        </svg>
      </div>

      <div className="mt-3 rounded-xl bg-white p-3 ring-1 ring-slate-200/80">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">Laras Tip Clearance (Kelegaan Hujung):</span>
          <span className="font-mono font-bold text-red-600">
            {clearance.toFixed(1)} mm → Kehilangan Tekanan ≈ {pressureLossPct}%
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
   M8: Rajah Skematik Interaktif Rig Ujian Duktus ISO 5801
   ========================================================= */
function VisualM8TestRig() {
  const [selectedPart, setSelectedPart] = useState("straightener");

  const parts: Record<string, { name: string; desc: string }> = {
    inlet: {
      name: "1. Salur Masuk (Bellmouth Inlet)",
      desc: "Bentuk loceng melengkung memastikan udara masuk ke dalam duktus dengan seragam tanpa pemisahan aliran di tepi tajam.",
    },
    fan: {
      name: "2. Kipas Ujian 400 mm",
      desc: "Menjana kenaikan tekanan dan aliran udara; disambungkan kepada tachometer (RPM) dan wattmeter untuk mengukur kuasa elektrik.",
    },
    straightener: {
      name: "3. Pelurus Aliran (Flow Straightener)",
      desc: "Komponen kritikal! Jaringan sarang lebah (honeycomb) ini menyingkirkan pusaran (swirl) selepas kipas supaya bacaan tekanan statik tepat.",
    },
    sensor: {
      name: "4. Pressure Tapping & Anemometer",
      desc: "Mengukur tekanan statik dinding (ΔPs) menggunakan manometer pembezaan dan profil halaju udara bagi mengira kadar aliran Q.",
    },
    damper: {
      name: "5. Damper Boleh Laras",
      desc: "Mengubah rintangan sistem (K) secara berperingkat dari 100% terbuka hingga 15% untuk memplot keseluruhan Fan Curve.",
    },
  };

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-slate-50 to-blue-50/40 p-5">
      <div className="mb-3 flex items-center gap-2">
        <Info className="h-4 w-4 text-blue-600" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
          Visualisasi Interaktif M8: Klik Komponen pada Rajah Rig Ujian Duktus 400 mm
        </h3>
      </div>

      {/* Rajah Skematik Rig Ujian Penuh */}
      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <svg viewBox="0 0 520 155" className="h-44 w-full">
          {/* Duktus Utama */}
          <rect x="60" y="34" width="400" height="82" fill="#F8FAFC" stroke="#334155" strokeWidth="2.5" />

          {/* 1. Bellmouth Inlet */}
          <g onClick={() => setSelectedPart("inlet")} className="cursor-pointer">
            <path
              d="M 24 18 Q 48 34 60 34 L 60 116 Q 48 116 24 132"
              fill="none"
              stroke={selectedPart === "inlet" ? "#2563EB" : "#475569"}
              strokeWidth={selectedPart === "inlet" ? "4.5" : "3"}
            />
            <circle cx="42" cy="75" r="10" fill={selectedPart === "inlet" ? "#2563EB" : "#E2E8F0"} />
            <text x="42" y="78.5" textAnchor="middle" className={`text-[9px] font-bold ${selectedPart === "inlet" ? "fill-white" : "fill-slate-700"}`}>
              1
            </text>
          </g>

          {/* 2. Kipas Ujian 400 mm */}
          <g onClick={() => setSelectedPart("fan")} className="cursor-pointer">
            <rect
              x="128"
              y="36"
              width="28"
              height="78"
              fill={selectedPart === "fan" ? "#DBEAFE" : "transparent"}
              rx="3"
            />
            <rect x="135" y="57" width="14" height="36" fill="#0F172A" rx="3" />
            <line x1="142" y1="38" x2="142" y2="57" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
            <line x1="142" y1="93" x2="142" y2="112" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
            <circle cx="142" cy="136" r="9" fill={selectedPart === "fan" ? "#2563EB" : "#E2E8F0"} />
            <text x="142" y="139.5" textAnchor="middle" className={`text-[9px] font-bold ${selectedPart === "fan" ? "fill-white" : "fill-slate-700"}`}>
              2
            </text>
          </g>

          {/* 3. Flow Straightener (Honeycomb) */}
          <g onClick={() => setSelectedPart("straightener")} className="cursor-pointer">
            <rect
              x="228"
              y="36"
              width="34"
              height="78"
              fill={selectedPart === "straightener" ? "#D1FAE5" : "#F1F5F9"}
              stroke={selectedPart === "straightener" ? "#059669" : "#64748B"}
              strokeWidth="2"
            />
            {[48, 62, 76, 90, 104].map((y) => (
              <line key={y} x1="228" y1={y} x2="262" y2={y} stroke="#64748B" strokeWidth="1" />
            ))}
            <circle cx="245" cy="136" r="9" fill={selectedPart === "straightener" ? "#2563EB" : "#E2E8F0"} />
            <text x="245" y="139.5" textAnchor="middle" className={`text-[9px] font-bold ${selectedPart === "straightener" ? "fill-white" : "fill-slate-700"}`}>
              3
            </text>
          </g>

          {/* 4. Pressure Tapping & Anemometer */}
          <g onClick={() => setSelectedPart("sensor")} className="cursor-pointer">
            {/* Sensor Atas (Pressure Tapping) */}
            <line x1="340" y1="34" x2="340" y2="16" stroke={selectedPart === "sensor" ? "#2563EB" : "#475569"} strokeWidth="2.5" />
            <rect
              x="318"
              y="4"
              width="44"
              height="16"
              rx="4"
              fill={selectedPart === "sensor" ? "#2563EB" : "#334155"}
            />
            <text x="340" y="15" textAnchor="middle" className="fill-white text-[8px] font-bold">
              ΔPs / Vz
            </text>
            {/* Probe dalam duktus */}
            <line x1="340" y1="36" x2="340" y2="75" stroke={selectedPart === "sensor" ? "#2563EB" : "#64748B"} strokeWidth="2" strokeDasharray="3 2" />
            <circle cx="340" cy="75" r="3.5" fill="#2563EB" />
            <circle cx="340" cy="136" r="9" fill={selectedPart === "sensor" ? "#2563EB" : "#E2E8F0"} />
            <text x="340" y="139.5" textAnchor="middle" className={`text-[9px] font-bold ${selectedPart === "sensor" ? "fill-white" : "fill-slate-700"}`}>
              4
            </text>
          </g>

          {/* 5. Damper Boleh Laras di Outlet */}
          <g onClick={() => setSelectedPart("damper")} className="cursor-pointer">
            <line
              x1="445"
              y1="42"
              x2="472"
              y2="108"
              stroke={selectedPart === "damper" ? "#D97706" : "#F59E0B"}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="458" cy="75" r="4" fill="#1E293B" />
            <circle cx="458" cy="136" r="9" fill={selectedPart === "damper" ? "#2563EB" : "#E2E8F0"} />
            <text x="458" y="139.5" textAnchor="middle" className={`text-[9px] font-bold ${selectedPart === "damper" ? "fill-white" : "fill-slate-700"}`}>
              5
            </text>
          </g>

          {/* Anak Panah Arah Aliran */}
          <line x1="72" y1="75" x2="118" y2="75" stroke="#2563EB" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="274" y1="75" x2="322" y2="75" stroke="#059669" strokeWidth="2" strokeDasharray="4 3" />
        </svg>
      </div>

      {/* Butang Pilihan Pantas */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {Object.entries(parts).map(([key, p]) => (
          <button
            key={key}
            onClick={() => setSelectedPart(key)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
              selectedPart === key
                ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-3.5">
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
