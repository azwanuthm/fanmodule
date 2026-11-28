"use client";

import { useState } from "react";
import { FanPerformance, getNaca4412Points } from "@/lib/fanPhysics";
import { CheckCircle2, AlertTriangle } from "lucide-react";

interface Props {
  perf: FanPerformance;
}

export default function AerofoilPanel2D({ perf }: Props) {
  const [selectedIdx, setSelectedIdx] = useState<number>(3); // default Mid station
  const station = perf.stations[selectedIdx] || perf.stations[0];

  const airfoilPts = getNaca4412Points(24);
  const svgPoints = airfoilPts
    .map((p) => {
      const sx = 24 + p.x * 210;
      const sy = 56 - p.y * 210;
      return `${sx.toFixed(1)},${sy.toFixed(1)}`;
    })
    .join(" ");

  // Skala vektor Velocity Triangle
  const maxU = Math.max(station.uSpeed, 15);
  const scale = 120 / maxU;
  const uLen = Math.min(130, Math.max(45, station.uSpeed * scale));
  const vzLen = Math.min(68, Math.max(22, station.vzSpeed * scale * 1.4));

  const x0 = 55;
  const y0 = 92;
  const xU = x0 + uLen;
  const yVz = y0 - vzLen;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-lg backdrop-blur-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold text-slate-900">
            Keratan NACA 4412 & Segi Tiga Halaju
          </h3>
          <p className="text-[11px] text-slate-500">
            Jejari: {station.rMm.toFixed(1)} mm
          </p>
        </div>
        <select
          value={selectedIdx}
          onChange={(e) => setSelectedIdx(Number(e.target.value))}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
        >
          {perf.stations.map((s, idx) => (
            <option key={s.index} value={idx}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* 2D Aerofoil Cross-Section SVG */}
      <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2">
        <svg viewBox="0 0 260 90" className="h-20 w-full">
          <line
            x1="15"
            y1="56"
            x2="245"
            y2="56"
            stroke="#CBD5E1"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <polygon
            points={svgPoints}
            fill="rgba(56, 189, 248, 0.2)"
            stroke="#0284C7"
            strokeWidth="1.8"
          />
        </svg>
        <div className="mt-1 flex flex-wrap justify-between gap-1 border-t border-slate-200/70 pt-1.5 text-[10px] font-medium text-slate-600">
          <span>Kord: {station.chordMm.toFixed(1)} mm</span>
          <span>Camber: 4.0%</span>
          <span>Tebal: 12.0%</span>
          <span>CL: {station.cl.toFixed(2)}</span>
        </div>
      </div>

      {/* Velocity Triangle SVG */}
      <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-800">
            Segi Tiga Halaju (U, Vz, W)
          </span>
        </div>
        <div className="mb-1 text-[10px] font-medium text-slate-600">
          φ={station.phiDeg.toFixed(1)}° | Twist β={station.twistDeg.toFixed(1)}° | α=
          {station.alphaDeg.toFixed(1)}°
        </div>

        <svg viewBox="0 0 240 112" className="h-28 w-full">
          {/* U vector (horizontal) */}
          <line x1={x0} y1={y0} x2={xU} y2={y0} stroke="#2563EB" strokeWidth="2.2" />
          <text
            x={(x0 + xU) / 2}
            y={y0 + 13}
            textAnchor="middle"
            className="fill-blue-600 text-[10px] font-bold"
          >
            U = {station.uSpeed.toFixed(1)} m/s
          </text>

          {/* Vz vector (vertical) */}
          <line x1={xU} y1={y0} x2={xU} y2={yVz} stroke="#059669" strokeWidth="2.2" />
          <text
            x={xU + 6}
            y={(y0 + yVz) / 2 + 3}
            className="fill-emerald-600 text-[10px] font-bold"
          >
            Vz={station.vzSpeed.toFixed(1)}
          </text>

          {/* W vector (hypotenuse) */}
          <line
            x1={x0}
            y1={y0}
            x2={xU}
            y2={yVz}
            stroke="#7C3AED"
            strokeWidth="2.2"
            strokeDasharray="4 2"
          />
          <text
            x={(x0 + xU) / 2 - 12}
            y={(y0 + yVz) / 2 - 6}
            textAnchor="middle"
            className="fill-violet-700 text-[10px] font-bold"
          >
            W={station.wSpeed.toFixed(1)}
          </text>
        </svg>
      </div>

      {/* Stability Status Badge */}
      {perf.hasStallRisk ? (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Risiko stall dikesan (α maks = {perf.maxAlphaDeg.toFixed(1)}°)</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>Julat operasi stabil (tiada risiko stall ketara)</span>
        </div>
      )}

      {/* Quick Performance KPIs */}
      <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2">
        <div className="rounded-lg bg-slate-50 p-2">
          <span className="block text-[10px] text-slate-500">Aliran (Q)</span>
          <span className="text-xs font-bold text-slate-900">
            {perf.flowRateM3s.toFixed(2)} m³/s
          </span>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <span className="block text-[10px] text-slate-500">Tekanan Statik</span>
          <span className="text-xs font-bold text-blue-700">
            {perf.staticPressurePa.toFixed(0)} Pa
          </span>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <span className="block text-[10px] text-slate-500">Kuasa Aci</span>
          <span className="text-xs font-bold text-slate-900">
            {perf.shaftPowerW.toFixed(0)} W
          </span>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <span className="block text-[10px] text-slate-500">Tip Speed</span>
          <span className="text-xs font-bold text-slate-900">
            {perf.tipSpeedMs.toFixed(1)} m/s
          </span>
        </div>
      </div>
    </div>
  );
}
