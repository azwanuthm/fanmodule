"use client";

import { useMemo, useRef, useState } from "react";
import { FAN_PRESETS, FanParams, computeFanPerformance } from "@/lib/fanPhysics";
import FanCanvas3D, { CameraView, FanCanvasHandle } from "@/components/FanCanvas3D";
import AerofoilPanel2D from "@/components/AerofoilPanel2D";
import { Download, Play, Pause, FileSpreadsheet } from "lucide-react";

export default function PenjanaPage() {
  const [params, setParams] = useState<FanParams>(FAN_PRESETS["HVAC Duct 400mm"]);
  const [isSpinning, setIsSpinning] = useState(true);
  const [activeView, setActiveView] = useState<CameraView>("isometric");
  const canvasRef = useRef<FanCanvasHandle>(null);

  const perf = useMemo(() => computeFanPerformance(params), [params]);

  const updateParam = <K extends keyof FanParams>(key: K, value: FanParams[K]) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleViewChange = (view: CameraView) => {
    setActiveView(view);
    canvasRef.current?.setCameraView(view);
  };

  const exportBladeStationsCSV = () => {
    const header =
      "Stesen,Jejari_r(mm),Kord_c(mm),Halaju_U(m/s),Halaju_Vz(m/s),Halaju_W(m/s),Sudut_Aliran_phi(deg),Sudut_Serangan_alpha(deg),Sudut_Twist_beta(deg),CL,CD,dT(N),dQ(Nm)\n";
    const rows = perf.stations
      .map(
        (s) =>
          `${s.index},${s.rMm.toFixed(2)},${s.chordMm.toFixed(2)},${s.uSpeed.toFixed(2)},${s.vzSpeed.toFixed(2)},${s.wSpeed.toFixed(2)},${s.phiDeg.toFixed(2)},${s.alphaDeg.toFixed(2)},${s.twistDeg.toFixed(2)},${s.cl.toFixed(3)},${s.cd.toFixed(4)},${s.dT.toFixed(3)},${s.dQ.toFixed(4)}`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `jadual-stesen-bilah-${Math.round(perf.diameterMm)}mm.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="engineering-grid relative h-[calc(100vh-3.5rem)] w-full overflow-hidden">
      {/* 3D Full-Bleed Canvas */}
      <div className="absolute inset-0">
        <FanCanvas3D ref={canvasRef} params={params} perf={perf} isSpinning={isSpinning} />
      </div>

      {/* Top-Center Camera Pills (matching reference image) */}
      <div className="pointer-events-auto absolute left-1/2 top-4 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-slate-200/90 bg-white/95 px-2 py-1 shadow-md backdrop-blur-sm">
        {(
          [
            { id: "isometric", label: "Isometrik" },
            { id: "front", label: "Depan" },
            { id: "side", label: "Sisi" },
            { id: "top", label: "Atas" },
          ] as { id: CameraView; label: string }[]
        ).map((v) => (
          <button
            key={v.id}
            onClick={() => handleViewChange(v.id)}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              activeView === v.id
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {v.label}
          </button>
        ))}
        <div className="mx-1 h-4 w-px bg-slate-200" />
        <button
          onClick={() => setIsSpinning((s) => !s)}
          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          title="Main / Jeda Putaran"
        >
          {isSpinning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Left Floating Control Panel (matching reference image) */}
      <aside className="pointer-events-auto absolute bottom-4 left-4 top-4 z-20 flex w-[310px] flex-col overflow-y-auto rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-lg backdrop-blur-sm">
        <div className="border-b border-slate-100 pb-3">
          <span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
            MAKMAL MAYA & CAD
          </span>
          <h1 className="mt-1 text-base font-extrabold text-slate-900">
            Penjana Kipas Paksi Industri
          </h1>
          <p className="text-[11px] text-slate-500">
            Pelajari profil bilah, segi tiga halaju & jana fail CAD untuk SWSF / ANSYS.
          </p>
        </div>

        {/* 1. Pratetap Aplikasi */}
        <div className="mt-3 border-b border-slate-100 pb-3">
          <h2 className="text-xs font-bold text-slate-800">1. Pratetap Aplikasi Sebenar</h2>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {Object.keys(FAN_PRESETS).map((name) => (
              <button
                key={name}
                onClick={() => setParams(FAN_PRESETS[name])}
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                  params.presetName === name
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Titik Operasi & Aerodinamik */}
        <div className="mt-3 space-y-2.5 border-b border-slate-100 pb-3">
          <h2 className="text-xs font-bold text-slate-800">2. Titik Operasi & Aerodinamik</h2>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">Kelajuan Motor:</span>
              <span className="font-bold text-slate-900">{params.rpm} rpm</span>
            </div>
            <input
              type="range"
              min={600}
              max={3000}
              step={50}
              value={params.rpm}
              onChange={(e) => updateParam("rpm", Number(e.target.value))}
              className="eng-slider mt-1"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">Sasaran Halaju Aliran (Vz):</span>
              <span className="font-bold text-slate-900">{params.targetVz.toFixed(1)} m/s</span>
            </div>
            <input
              type="range"
              min={2}
              max={16}
              step={0.1}
              value={params.targetVz}
              onChange={(e) => updateParam("targetVz", Number(e.target.value))}
              className="eng-slider mt-1"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-slate-50 p-2 text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={params.autoTwist}
              onChange={(e) => updateParam("autoTwist", e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-blue-600"
            />
            Mod Auto-Twist (Free Vortex)
          </label>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">Sudut Serangan Sasaran (α):</span>
              <span className="font-bold text-slate-900">{params.targetAlpha.toFixed(1)}°</span>
            </div>
            <input
              type="range"
              min={1}
              max={14}
              step={0.5}
              value={params.targetAlpha}
              onChange={(e) => updateParam("targetAlpha", Number(e.target.value))}
              className="eng-slider mt-1"
            />
          </div>
        </div>

        {/* 3. Dimensi Rotor & Bilah */}
        <div className="mt-3 space-y-2.5 pb-3">
          <h2 className="text-xs font-bold text-slate-800">3. Dimensi Rotor & Bilah</h2>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">Bilangan Bilah:</span>
              <span className="font-bold text-slate-900">{params.bladeCount}</span>
            </div>
            <input
              type="range"
              min={3}
              max={10}
              step={1}
              value={params.bladeCount}
              onChange={(e) => updateParam("bladeCount", Number(e.target.value))}
              className="eng-slider mt-1"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">Jejari Hab:</span>
              <span className="font-bold text-slate-900">{params.hubRadiusMm} mm</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={2}
              value={params.hubRadiusMm}
              onChange={(e) => updateParam("hubRadiusMm", Number(e.target.value))}
              className="eng-slider mt-1"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">Panjang Bilah (Span):</span>
              <span className="font-bold text-slate-900">{params.bladeSpanMm} mm</span>
            </div>
            <input
              type="range"
              min={40}
              max={200}
              step={5}
              value={params.bladeSpanMm}
              onChange={(e) => updateParam("bladeSpanMm", Number(e.target.value))}
              className="eng-slider mt-1"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">Kord Pangkal (Root):</span>
              <span className="font-bold text-slate-900">{params.rootChordMm} mm</span>
            </div>
            <input
              type="range"
              min={18}
              max={80}
              step={2}
              value={params.rootChordMm}
              onChange={(e) => updateParam("rootChordMm", Number(e.target.value))}
              className="eng-slider mt-1"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">Kembangan Hujung (Taper):</span>
              <span className="font-bold text-slate-900">{params.taperRatio.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.6}
              step={0.05}
              value={params.taperRatio}
              onChange={(e) => updateParam("taperRatio", Number(e.target.value))}
              className="eng-slider mt-1"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px]">
              <span className="text-slate-600">Sapuan Sabit (Sweep):</span>
              <span className="font-bold text-slate-900">{params.sweepMm} mm</span>
            </div>
            <input
              type="range"
              min={-25}
              max={35}
              step={1}
              value={params.sweepMm}
              onChange={(e) => updateParam("sweepMm", Number(e.target.value))}
              className="eng-slider mt-1"
            />
          </div>
        </div>

        {/* Export CAD / CSV Buttons */}
        <div className="mt-auto grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
          <button
            onClick={exportBladeStationsCSV}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-slate-800"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            CSV Stesen
          </button>
          <button
            onClick={() => canvasRef.current?.exportSTL()}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-blue-700"
          >
            <Download className="h-3.5 w-3.5" />
            Eksport .STL
          </button>
        </div>
      </aside>

      {/* Right Floating Diagnostic Panel */}
      <aside className="pointer-events-auto absolute right-4 top-4 z-20 hidden w-[300px] xl:block">
        <AerofoilPanel2D perf={perf} />
      </aside>
    </div>
  );
}
