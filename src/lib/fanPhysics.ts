export interface FanParams {
  presetName: string;
  rpm: number;             // Kelajuan putaran (RPM)
  targetVz: number;        // Sasaran halaju paksi Vz (m/s)
  autoTwist: boolean;      // Mod Auto-Twist (Free Vortex)
  targetAlpha: number;     // Sudut serangan sasaran (darjah)
  bladeCount: number;      // Bilangan bilah (B)
  hubRadiusMm: number;     // Jejari hab (mm)
  bladeSpanMm: number;     // Panjang bilah / span (mm)
  rootChordMm: number;     // Kord pangkal (mm)
  taperRatio: number;      // Nisbah kembangan hujung (tip/root)
  midBulge: number;        // Kembung tengah
  sweepMm: number;         // Sapuan sabit (+Fwd / -Bwd) mm
  tipClearanceMm: number;  // Kelegaan hujung (mm)
}

export interface StationResult {
  index: number;
  label: string;
  rFraction: number;       // 0 = root, 0.5 = mid, 1 = tip
  rMm: number;             // Jejari (mm)
  chordMm: number;         // Kord (mm)
  uSpeed: number;          // Halaju bilah U (m/s)
  vzSpeed: number;         // Halaju paksi Vz (m/s)
  wSpeed: number;          // Halaju relatif W (m/s)
  phiDeg: number;          // Sudut aliran phi (darjah)
  alphaDeg: number;        // Sudut serangan alpha (darjah)
  twistDeg: number;        // Sudut bilah / pitch beta (darjah)
  cl: number;              // Pekali angkatan CL
  cd: number;              // Pekali seretan CD
  dT: number;              // Sumbangan tujahan elemen (N)
  dQ: number;              // Sumbangan tork elemen (N.m)
  isStalled: boolean;
}

export interface FanPerformance {
  diameterMm: number;
  hubToTipRatio: number;
  sweptAreaM2: number;
  tipSpeedMs: number;
  flowRateM3s: number;     // Q (m^3/s)
  flowRateCMH: number;     // Q (m^3/h)
  staticPressurePa: number; // Delta Ps (Pa)
  totalPressurePa: number;  // Delta Pt (Pa)
  shaftPowerW: number;     // Kuasa aci (W)
  electricalPowerW: number;// Kuasa elektrik (W)
  totalEfficiencyPct: number;
  maxAlphaDeg: number;
  hasStallRisk: boolean;
  stations: StationResult[];
}

export const AIR_DENSITY = 1.184; // kg/m^3 pada ~25°C (iklim Malaysia)

export const FAN_PRESETS: Record<string, FanParams> = {
  "HVAC Duct 400mm": {
    presetName: "HVAC Duct 400mm",
    rpm: 1450,
    targetVz: 9.1,
    autoTwist: true,
    targetAlpha: 5.0,
    bladeCount: 6,
    hubRadiusMm: 70,
    bladeSpanMm: 130,
    rootChordMm: 52,
    taperRatio: 1.15,
    midBulge: 0.08,
    sweepMm: 12,
    tipClearanceMm: 2.5,
  },
  "Radiator": {
    presetName: "Radiator",
    rpm: 2100,
    targetVz: 7.5,
    autoTwist: true,
    targetAlpha: 5.5,
    bladeCount: 7,
    hubRadiusMm: 55,
    bladeSpanMm: 125,
    rootChordMm: 48,
    taperRatio: 1.25,
    midBulge: 0.05,
    sweepMm: 20,
    tipClearanceMm: 3.0,
  },
  "Kipas PC 120mm": {
    presetName: "Kipas PC 120mm",
    rpm: 1800,
    targetVz: 3.2,
    autoTwist: true,
    targetAlpha: 4.5,
    bladeCount: 7,
    hubRadiusMm: 20,
    bladeSpanMm: 40,
    rootChordMm: 22,
    taperRatio: 1.3,
    midBulge: 0.0,
    sweepMm: 8,
    tipClearanceMm: 1.2,
  },
  "Aliran Bebas": {
    presetName: "Aliran Bebas",
    rpm: 1200,
    targetVz: 6.0,
    autoTwist: true,
    targetAlpha: 4.0,
    bladeCount: 5,
    hubRadiusMm: 60,
    bladeSpanMm: 160,
    rootChordMm: 42,
    taperRatio: 1.35,
    midBulge: 0.0,
    sweepMm: 22,
    tipClearanceMm: 4.0,
  },
};

/**
 * Model polar NACA 4412 dengan kejatuhan daya angkatan realistik selepas sudut stall (13.5°)
 */
export function getNaca4412Polar(alphaDeg: number): { cl: number; cd: number; stalled: boolean } {
  const stallAngle = 13.5;
  const zeroLiftAngle = -4.0;
  let cl = 0;
  let cd = 0.015;
  let stalled = false;

  if (alphaDeg <= stallAngle && alphaDeg >= -8) {
    cl = 0.102 * (alphaDeg - zeroLiftAngle);
    cl = Math.min(cl, 1.55);
    cd = 0.014 + 0.00045 * Math.pow(alphaDeg - 2.0, 2);
  } else if (alphaDeg > stallAngle) {
    stalled = true;
    const excess = alphaDeg - stallAngle;
    // Kejatuhan CL yang ketara pada zon stall untuk menghasilkan lekukan Fan Curve sebenar
    cl = Math.max(0.52, 1.55 - 0.095 * excess);
    cd = 0.08 + 0.022 * excess;
  } else {
    stalled = true;
    cl = Math.max(-0.6, 0.102 * (alphaDeg - zeroLiftAngle));
    cd = 0.09;
  }

  return { cl, cd, stalled };
}

/**
 * Penjanaan koordinat 2D profil NACA 4412 untuk paparan SVG dan 3D loft
 */
export function getNaca4412Points(numPoints = 28): { x: number; y: number }[] {
  const m = 0.04;
  const p = 0.4;
  const t = 0.12;

  const upper: { x: number; y: number }[] = [];
  const lower: { x: number; y: number }[] = [];

  for (let i = 0; i <= numPoints; i++) {
    const beta = (i / numPoints) * Math.PI;
    const x = 0.5 * (1 - Math.cos(beta));
    const yt =
      5 *
      t *
      (0.2969 * Math.sqrt(x) -
        0.126 * x -
        0.3516 * x * x +
        0.2843 * x * x * x -
        0.1015 * x * x * x * x);

    let yc = 0;
    let dyc = 0;
    if (x < p) {
      yc = (m / (p * p)) * (2 * p * x - x * x);
      dyc = ((2 * m) / (p * p)) * (p - x);
    } else {
      yc = (m / Math.pow(1 - p, 2)) * (1 - 2 * p + 2 * p * x - x * x);
      dyc = ((2 * m) / Math.pow(1 - p, 2)) * (p - x);
    }
    const theta = Math.atan(dyc);
    upper.push({ x: x - yt * Math.sin(theta), y: yc + yt * Math.cos(theta) });
    lower.push({ x: x + yt * Math.sin(theta), y: yc - yt * Math.cos(theta) });
  }

  return [...upper, ...lower.reverse()];
}

/**
 * Pengiraan BEMT berbilang stesen jejari.
 * Jika fixedTwistsDeg diberikan (semasa sapuan Fan Curve), geometri bilah dikunci tetap
 * supaya perubahan aliran Q mengubah sudut serangan alpha = beta - phi secara fizikal.
 */
export function computeFanPerformance(
  params: FanParams,
  overrideVz?: number,
  fixedTwistsDeg?: number[]
): FanPerformance {
  const numStations = 7;
  const rHub = params.hubRadiusMm / 1000;
  const rTip = (params.hubRadiusMm + params.bladeSpanMm) / 1000;
  const diameterMm = rTip * 2000;
  const omega = (2 * Math.PI * params.rpm) / 60;
  const vz = overrideVz !== undefined ? overrideVz : params.targetVz;
  const dr = (rTip - rHub) / numStations;

  const sweptAreaM2 = Math.PI * (rTip * rTip - rHub * rHub);
  const stations: StationResult[] = [];

  let totalThrust = 0;
  let totalTorque = 0;
  let maxAlphaDeg = -999;
  let stalledStations = 0;

  // Sudut rujukan pada mid-span jika Auto-Twist dimatikan
  const rMid = rHub + 0.5 * (rTip - rHub);
  const phiMidDeg = (Math.atan2(params.targetVz, omega * rMid) * 180) / Math.PI;
  const fixedPitchDeg = phiMidDeg + params.targetAlpha;

  for (let i = 0; i < numStations; i++) {
    const frac = (i + 0.5) / numStations;
    const r = rHub + frac * (rTip - rHub);
    const u = omega * r;
    const w = Math.sqrt(u * u + vz * vz);
    const phiRad = Math.atan2(vz, u);
    const phiDeg = (phiRad * 180) / Math.PI;

    let twistDeg: number;
    let alphaDeg: number;

    if (fixedTwistsDeg && fixedTwistsDeg[i] !== undefined) {
      // Geometri bilah fizikal yang sudah dikunci (ujian off-design / Makmal Maya)
      twistDeg = fixedTwistsDeg[i];
      alphaDeg = twistDeg - phiDeg;
    } else if (params.autoTwist) {
      alphaDeg = params.targetAlpha;
      twistDeg = phiDeg + alphaDeg;
    } else {
      twistDeg = fixedPitchDeg;
      alphaDeg = twistDeg - phiDeg;
    }

    const chordMm =
      params.rootChordMm *
      (1 + (params.taperRatio - 1) * frac + params.midBulge * Math.sin(Math.PI * frac));
    const chordM = chordMm / 1000;

    const { cl, cd, stalled } = getNaca4412Polar(alphaDeg);
    if (stalled || alphaDeg > 12.0) stalledStations++;
    if (alphaDeg > maxAlphaDeg) maxAlphaDeg = alphaDeg;

    // Faktor kehilangan hujung Prandtl ringkas
    const tipLossFactor = Math.max(
      0.55,
      1 - 0.12 * Math.exp(-6 * (1 - frac)) - (params.tipClearanceMm / diameterMm) * 1.8
    );

    const qDyn = 0.5 * AIR_DENSITY * w * w;
    const dL = qDyn * chordM * cl * dr * tipLossFactor;
    const dD = qDyn * chordM * cd * dr;

    const dT = params.bladeCount * (dL * Math.cos(phiRad) - dD * Math.sin(phiRad));
    const dQ = params.bladeCount * r * (dL * Math.sin(phiRad) + dD * Math.cos(phiRad));

    totalThrust += dT;
    totalTorque += Math.max(0, dQ);

    let label = `Stesen ${i + 1}`;
    if (i === 0) label = "Pangkal (Root)";
    else if (i === Math.floor(numStations / 2)) label = "Tengah (Mid)";
    else if (i === numStations - 1) label = "Hujung (Tip)";

    stations.push({
      index: i + 1,
      label,
      rFraction: frac,
      rMm: r * 1000,
      chordMm,
      uSpeed: u,
      vzSpeed: vz,
      wSpeed: w,
      phiDeg,
      alphaDeg,
      twistDeg,
      cl,
      cd,
      dT,
      dQ,
      isStalled: stalled || alphaDeg > 12.0,
    });
  }

  const hasStallRisk = stalledStations >= 2;
  const flowRateM3s = sweptAreaM2 * vz;
  const flowRateCMH = flowRateM3s * 3600;
  const staticPressurePa = Math.max(0, totalThrust / sweptAreaM2);
  const dynamicPressurePa = 0.5 * AIR_DENSITY * vz * vz;
  const totalPressurePa = staticPressurePa + dynamicPressurePa;
  const shaftPowerW = Math.max(8, totalTorque * omega);
  const motorEfficiency = 0.82;
  const electricalPowerW = shaftPowerW / motorEfficiency;
  const airPowerW = flowRateM3s * totalPressurePa;
  const totalEfficiencyPct = Math.min(86, Math.max(0, (airPowerW / shaftPowerW) * 100));

  return {
    diameterMm,
    hubToTipRatio: rHub / rTip,
    sweptAreaM2,
    tipSpeedMs: omega * rTip,
    flowRateM3s,
    flowRateCMH,
    staticPressurePa,
    totalPressurePa,
    shaftPowerW,
    electricalPowerW,
    totalEfficiencyPct,
    maxAlphaDeg,
    hasStallRisk,
    stations,
  };
}

export interface CurvePoint {
  flowM3s: number;
  bemtPressurePa: number;
  virtualExpPressurePa: number;
  systemCurvePa: number;
  efficiencyPct: number;
  inStallZone: boolean;
}

/**
 * Menjana lengkung prestasi penuh (Fan Curve) dengan GEOMETRI BILAH TETAP (dikunci pada titik reka bentuk).
 * Ini memastikan lengkung mencondong ke bawah secara fizikal dari puncak ke Free Delivery (0 Pa)
 * serta memaparkan lekukan Zon Stall di sebelah kiri.
 */
export function generateFanCurve(params: FanParams, damperOpenPct = 70): CurvePoint[] {
  const points: CurvePoint[] = [];

  // 1. Kunci geometri bilah pada titik reka bentuk asal (1450 RPM, Vz = 9.1 m/s)
  const designParams: FanParams = { ...params, rpm: 1450 };
  const designPerf = computeFanPerformance(designParams);
  const lockedTwists = designPerf.stations.map((s) => s.twistDeg);

  // Skala halaju maksimum mengikut RPM semasa (Fan Law: Q berkadar langsung dengan RPM)
  const rpmScale = params.rpm / 1450;
  const maxVz = 13.6 * rpmScale;
  const steps = 16;

  // Pekali rintangan sistem K bergantung pada bukaan damper (15% = sangat curam/stall, 100% = sangat landai/free delivery)
  const openRatio = Math.max(0.14, damperOpenPct / 100);
  const refQ = designPerf.flowRateM3s;
  const refP = designPerf.staticPressurePa;
  const kSystem = (refP / Math.pow(Math.max(0.1, refQ), 2)) * Math.pow(0.68 / openRatio, 2.5);

  const maxDisplayP = refP * Math.pow(rpmScale, 2) * 2.0;

  for (let i = 1; i <= steps; i++) {
    const vz = (i / steps) * maxVz;
    const perf = computeFanPerformance(params, vz, lockedTwists);

    // Simulasi kesan dunia sebenar Makmal Maya (tip clearance, wake, dan kehilangan tambahan dalam zon stall)
    const stallPenalty = perf.hasStallRisk ? 0.80 : 0.92;
    const tipPenalty = Math.max(0.78, 1 - (params.tipClearanceMm / perf.diameterMm) * 4.8);
    const virtualExpPressurePa = Math.max(0, perf.staticPressurePa * stallPenalty * tipPenalty);

    const systemCurvePa = Math.min(maxDisplayP, kSystem * Math.pow(perf.flowRateM3s, 2));

    points.push({
      flowM3s: Number(perf.flowRateM3s.toFixed(3)),
      bemtPressurePa: Number(perf.staticPressurePa.toFixed(1)),
      virtualExpPressurePa: Number(virtualExpPressurePa.toFixed(1)),
      systemCurvePa: Number(systemCurvePa.toFixed(1)),
      efficiencyPct: Number(perf.totalEfficiencyPct.toFixed(1)),
      inStallZone: perf.hasStallRisk,
    });
  }

  return points;
}

/**
 * Mengira titik operasi semasa di Makmal Maya mengikut persilangan tepat antara
 * Fan Curve (Makmal Maya) dengan System Curve (bukaan damper).
 */
export function computeVirtualLabReading(
  params: FanParams,
  damperOpenPct: number,
  includeNoise: boolean
) {
  const curve = generateFanCurve(params, damperOpenPct);

  // Cari persilangan licin (interpolasi linear) antara virtualExpPressurePa dan systemCurvePa
  let opFlow = curve[curve.length - 1].flowM3s;
  let opVLabP = curve[curve.length - 1].virtualExpPressurePa;
  let opBemtP = curve[curve.length - 1].bemtPressurePa;
  let opEff = curve[curve.length - 1].efficiencyPct;
  let opStall = curve[curve.length - 1].inStallZone;

  for (let i = 0; i < curve.length - 1; i++) {
    const p1 = curve[i];
    const p2 = curve[i + 1];
    const d1 = p1.virtualExpPressurePa - p1.systemCurvePa;
    const d2 = p2.virtualExpPressurePa - p2.systemCurvePa;

    if (d1 >= 0 && d2 <= 0) {
      const frac = d1 / Math.max(1e-6, d1 - d2);
      opFlow = p1.flowM3s + frac * (p2.flowM3s - p1.flowM3s);
      opVLabP = p1.virtualExpPressurePa + frac * (p2.virtualExpPressurePa - p1.virtualExpPressurePa);
      opBemtP = p1.bemtPressurePa + frac * (p2.bemtPressurePa - p1.bemtPressurePa);
      opEff = p1.efficiencyPct + frac * (p2.efficiencyPct - p1.efficiencyPct);
      opStall = frac < 0.5 ? p1.inStallZone : p2.inStallZone;
      break;
    }
  }

  const noiseQ = includeNoise ? 1 + (Math.random() - 0.5) * 0.025 : 1;
  const noiseP = includeNoise ? 1 + (Math.random() - 0.5) * 0.032 : 1;
  const flowM3s = Number((opFlow * noiseQ).toFixed(3));
  const staticPressurePa = Number(Math.max(0, opVLabP * noiseP).toFixed(1));
  const bemtPressurePa = Number(opBemtP.toFixed(1));

  const designParams: FanParams = { ...params, rpm: 1450 };
  const lockedTwists = computeFanPerformance(designParams).stations.map((s) => s.twistDeg);
  const rHub = params.hubRadiusMm / 1000;
  const rTip = (params.hubRadiusMm + params.bladeSpanMm) / 1000;
  const area = Math.PI * (rTip * rTip - rHub * rHub);
  const vz = flowM3s / area;
  const perf = computeFanPerformance(params, vz, lockedTwists);

  const electricalPowerW = Number(
    (perf.electricalPowerW * (includeNoise ? 1 + (Math.random() - 0.5) * 0.025 : 1)).toFixed(1)
  );
  const errorPct =
    bemtPressurePa > 1
      ? Number((Math.abs((bemtPressurePa - staticPressurePa) / bemtPressurePa) * 100).toFixed(1))
      : 0;

  let zoneStatus: "STALL" | "BEP" | "FREE_DELIVERY" = "BEP";
  if (opStall) zoneStatus = "STALL";
  else if (staticPressurePa < 25) zoneStatus = "FREE_DELIVERY";

  return {
    damperOpenPct,
    rpm: params.rpm,
    flowM3s,
    flowCMH: Number((flowM3s * 3600).toFixed(0)),
    staticPressurePa,
    bemtPressurePa,
    electricalPowerW,
    efficiencyPct: Number(opEff.toFixed(1)),
    errorPct,
    inStallZone: opStall,
    zoneStatus,
  };
}
