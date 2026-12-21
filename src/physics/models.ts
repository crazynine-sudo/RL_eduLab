import {
  LabId,
  LabParameters,
  ProbePlacement,
  SimulationMetrics,
  WireConnection,
} from '../types/lab';

// Physical constants (SI units)
const Q_E = 1.602176634e-19; // C
const K_B = 1.380649e-23; // J/K

export const DEFAULT_PARAMETERS: LabParameters = {
  // Lab 1: Diodes
  diodeVariant: 'rectifier',
  diodeVoltage: 5.0,
  diodeResistance: 330,
  diodeTempC: 25,
  diodeZenerVz: 5.1,
  diodeLightLux: 2500,
  diodeReversed: false,

  // Lab 2: Transistors (BJT & FET)
  transistorVariant: 'npn',
  bjtVbb: 3.0,
  bjtRb: 47000,
  bjtVcc: 12.0,
  bjtRc: 1000,
  bjtTempC: 25,
  bjtBeta0: 150,
  bjtThermalResistance: 120,
  fetVgs: 2.8,
  fetVds: 6.0,
  fetIdssMa: 10,
  fetVp: -3.5,
  fetVth: 1.8,

  // Lab 3: Rectifiers
  rectifierVariant: 'bridge',
  rectVacRms: 12.0,
  rectFrequency: 50,
  rectLoadR: 470,
  rectFilterCapUf: 470,
  rectCapEnabled: true,

  // Lab 4: TRIAC
  triacVacRms: 12.0,
  triacFrequency: 50,
  triacFiringAngleDeg: 60,
  triacLoadR: 100,
  triacInductanceMh: 10,
  triacGateCurrentMa: 25,
  triacHoldingCurrentMa: 15,

  // Lab 5: Oscillators
  oscillatorVariant: 'wien-bridge',
  oscR: 10000,
  oscR2: 22000,
  oscCnf: 10,
  oscLmH: 10,
  oscGain: 3.2,
  oscSupplyV: 9.0,
};

function thermalVoltage(tempC: number): number {
  const T = Math.max(200, tempC + 273.15);
  return (K_B * T) / Q_E;
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

function safeDiv(a: number, b: number, fallback = 0): number {
  if (!Number.isFinite(a) || !Number.isFinite(b) || Math.abs(b) < 1e-12) return fallback;
  return a / b;
}

function computeStats(samples: number[], durationMs: number): {
  amp: number;
  rms: number;
  avg: number;
  freqHz: number;
  periodMs: number;
} {
  if (!samples.length || durationMs <= 0) {
    return { amp: 0, rms: 0, avg: 0, freqHz: 0, periodMs: 0 };
  }
  let max = -Infinity;
  let min = Infinity;
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = samples[i];
    if (v > max) max = v;
    if (v < min) min = v;
    sum += v;
    sumSq += v * v;
  }
  const avg = sum / samples.length;
  const rms = Math.sqrt(sumSq / samples.length);
  const amp = (max - min) / 2;

  // Estimate frequency via positive-slope threshold crossings around avg
  const crossings: number[] = [];
  const hyst = Math.max(amp * 0.08, 0.01);
  let armed = samples[0] < avg - hyst;
  for (let i = 1; i < samples.length; i++) {
    if (samples[i] < avg - hyst) armed = true;
    if (armed && samples[i - 1] < avg && samples[i] >= avg) {
      const frac = safeDiv(avg - samples[i - 1], samples[i] - samples[i - 1], 0.5);
      crossings.push(((i - 1 + frac) / (samples.length - 1)) * durationMs);
      armed = false;
    }
  }
  let periodMs = 0;
  if (crossings.length >= 2) {
    periodMs = (crossings[crossings.length - 1] - crossings[0]) / (crossings.length - 1);
  }
  const freqHz = periodMs > 1e-4 ? 1000 / periodMs : 0;
  return { amp, rms, avg, freqHz, periodMs };
}

function makeOpenCircuitMetrics(
  code: 'open_circuit' | 'probe_open' | 'short_circuit',
  msgUz: string,
  msgEn: string
): SimulationMetrics {
  return {
    validCircuit: false,
    errorCode: code,
    errorMessage: { uz: msgUz, en: msgEn },
    primaryReadings: [],
    theoreticalVsSim: [],
    scopeStats: { ch1Amp: 0, ch1Rms: 0, ch1Avg: 0, ch1FreqHz: 0, ch1PeriodMs: 0, ch2Amp: 0, ch2Rms: 0 },
    dmmReadings: {
      VDC: { value: null, unit: 'V', status: 'error', note: { uz: msgUz, en: msgEn } },
      VAC: { value: null, unit: 'V', status: 'error', note: { uz: msgUz, en: msgEn } },
      IDC: { value: null, unit: 'mA', status: 'error', note: { uz: msgUz, en: msgEn } },
      IAC: { value: null, unit: 'mA', status: 'error', note: { uz: msgUz, en: msgEn } },
      OHM: { value: null, unit: 'Ω', status: 'error', note: { uz: msgUz, en: msgEn } },
      DIODE: { value: null, unit: 'V', status: 'error', note: { uz: msgUz, en: msgEn } },
    },
    waveforms: {
      tMs: [0, 10, 20],
      ch1: [0, 0, 0],
      ch2: [0, 0, 0],
      ch1Label: { uz: 'CH1 (Xato)', en: 'CH1 (Error)' },
      ch2Label: { uz: 'CH2 (Xato)', en: 'CH2 (Error)' },
      ch1Unit: 'V',
      ch2Unit: 'V',
    },
    extra: {},
    xyCurves: [],
  };
}

// =========================================================================
// LAB 1: SEMICONDUCTOR DIODES (Shockley + Zener + Schottky + LED + Photo)
// =========================================================================
interface DiodeParams {
  Is: number;
  n: number;
  Rs: number;
  VfNom: number;
  Vz?: number;
  maxCurrentA: number;
  color: string;
}

function getDiodeSpec(variant: LabParameters['diodeVariant'], zenerVz: number): DiodeParams {
  switch (variant) {
    case 'schottky':
      return { Is: 1.5e-7, n: 1.05, Rs: 0.4, VfNom: 0.32, maxCurrentA: 1.0, color: '#0284c7' };
    case 'zener':
      return { Is: 4e-10, n: 1.6, Rs: 1.2, VfNom: 0.72, Vz: clamp(zenerVz, 3.0, 12.0), maxCurrentA: 0.2, color: '#d97706' };
    case 'led':
      return { Is: 1e-20, n: 1.9, Rs: 5.0, VfNom: 2.0, maxCurrentA: 0.03, color: '#dc2626' };
    case 'photodiode':
      return { Is: 1.5e-10, n: 1.3, Rs: 2.0, VfNom: 0.62, maxCurrentA: 0.05, color: '#059669' };
    case 'rectifier':
    default:
      return { Is: 2.5e-9, n: 1.8, Rs: 0.6, VfNom: 0.7, maxCurrentA: 1.0, color: '#0284c7' };
  }
}

function diodeCurrent(vd: number, spec: DiodeParams, tempC: number, lightLux: number): number {
  const Vt = thermalVoltage(tempC);
  // Temperature scaling of Is (doubles roughly every 8–10 C for Si)
  const IsT = spec.Is * Math.pow(2, (tempC - 25) / 10);
  // Upper clamp must stay high enough for low-Is devices (LED Is=1e-20 needs arg ~40 at 2 V).
  const expArg = clamp(vd / (spec.n * Vt), -40, 80);
  let i = IsT * (Math.exp(expArg) - 1);

  // Zener reverse breakdown knee
  if (spec.Vz !== undefined && vd < 0) {
    const rev = -vd;
    const zArg = clamp((rev - spec.Vz) / 0.08, -40, 30);
    i -= 0.005 * Math.exp(zArg);
  }

  // Photodiode photocurrent (proportional to illuminance)
  if (spec.color === '#059669') {
    const iPhoto = (clamp(lightLux, 0, 20000) / 10000) * 0.008; // up to 8 mA @ 10klux
    i -= iPhoto;
  }

  return clamp(i, -2, 2);
}

function solveDiodeSeries(
  Vs: number,
  Rload: number,
  spec: DiodeParams,
  tempC: number,
  lightLux: number
): { Vd: number; Id: number } {
  const R = Math.max(1, Rload + spec.Rs);
  // Bisection + Newton safeguard for guaranteed convergence: f(Vd) = Id(Vd) - (Vs - Vd)/R = 0
  let lo = Math.min(Vs - 1, spec.Vz ? -spec.Vz - 2 : -15);
  let hi = Math.max(Vs + 1, 5);
  for (let iter = 0; iter < 80; iter++) {
    const mid = 0.5 * (lo + hi);
    const fMid = diodeCurrent(mid, spec, tempC, lightLux) - (Vs - mid) / R;
    if (Math.abs(fMid) < 1e-10) {
      return { Vd: mid, Id: (Vs - mid) / R };
    }
    if (fMid > 0) hi = mid;
    else lo = mid;
  }
  const Vd = 0.5 * (lo + hi);
  return { Vd, Id: (Vs - Vd) / R };
}

function simulateDiodes(params: LabParameters): SimulationMetrics {
  const spec = getDiodeSpec(params.diodeVariant, params.diodeZenerVz);
  const effectiveVs = params.diodeReversed ? -params.diodeVoltage : params.diodeVoltage;
  const R = Math.max(10, params.diodeResistance);
  const { Vd, Id } = solveDiodeSeries(effectiveVs, R, spec, params.diodeTempC, params.diodeLightLux);
  const Vr = effectiveVs - Vd;
  const PdMw = Math.abs(Vd * Id) * 1000;

  // Theoretical piecewise approximation
  const VfTheo = spec.VfNom - 0.002 * (params.diodeTempC - 25);
  let IdTheo = 0;
  let VdTheo = effectiveVs;
  if (effectiveVs > VfTheo) {
    VdTheo = VfTheo;
    IdTheo = (effectiveVs - VfTheo) / R;
  } else if (spec.Vz && effectiveVs < -spec.Vz) {
    VdTheo = -spec.Vz;
    IdTheo = (effectiveVs + spec.Vz) / R;
  } else if (params.diodeVariant === 'photodiode') {
    const iPhoto = (params.diodeLightLux / 10000) * 0.008;
    IdTheo = -iPhoto;
    VdTheo = clamp(effectiveVs + iPhoto * R, -10, VfTheo);
  }

  const errPct =
    Math.abs(IdTheo) > 1e-6 ? Math.abs(((Id - IdTheo) / IdTheo) * 100) : Math.abs(Id * 1000);

  // Build I-V curve + Load line
  const ivPoints: { x: number; y: number }[] = [];
  const vMin = params.diodeVariant === 'zener' ? -Math.max(8, (spec.Vz || 5.1) + 2) : -3;
  const vMax = params.diodeVariant === 'led' ? 2.8 : 1.1;
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const v = vMin + ((vMax - vMin) * i) / steps;
    const currMa = diodeCurrent(v, spec, params.diodeTempC, params.diodeLightLux) * 1000;
    ivPoints.push({ x: v, y: clamp(currMa, -40, 45) });
  }

  const loadLine: { x: number; y: number }[] = [
    { x: clamp(effectiveVs, vMin, vMax), y: clamp(((effectiveVs - clamp(effectiveVs, vMin, vMax)) / R) * 1000, -40, 45) },
    { x: vMin, y: clamp(((effectiveVs - vMin) / R) * 1000, -40, 45) },
    { x: vMax, y: clamp(((effectiveVs - vMax) / R) * 1000, -40, 45) },
  ];

  // Dynamic AC ripple probe view (small 0.5Vpp sinusoidal test signal superimposed on DC bias)
  const durationMs = 20;
  const N = 160;
  const tMs: number[] = [];
  const ch1: number[] = [];
  const ch2: number[] = [];
  for (let i = 0; i < N; i++) {
    const t = (durationMs * i) / (N - 1);
    tMs.push(t);
    const vIn = effectiveVs + 0.5 * Math.sin((2 * Math.PI * 100 * t) / 1000);
    const sol = solveDiodeSeries(vIn, R, spec, params.diodeTempC, params.diodeLightLux);
    ch1.push(vIn);
    ch2.push(sol.Vd);
  }
  const ch1Stats = computeStats(ch1, durationMs);
  const ch2Stats = computeStats(ch2, durationMs);

  let warningMessage: SimulationMetrics['warningMessage'];
  if (Math.abs(Id) > spec.maxCurrentA * 0.85) {
    warningMessage = {
      uz: `Diqqat: diod toki (${(Math.abs(Id) * 1000).toFixed(1)} mA) ruxsat etilgan chegaraga (${(spec.maxCurrentA * 1000).toFixed(0)} mA) yaqinlashdi! Qarshilikni oshiring.`,
      en: `Warning: diode current (${(Math.abs(Id) * 1000).toFixed(1)} mA) is approaching the safe limit (${(spec.maxCurrentA * 1000).toFixed(0)} mA). Increase series resistance.`,
    };
  } else if (params.diodeReversed) {
    warningMessage = {
      uz: 'Diod teskari ulash rejimida (Anod ↔ Katod almashtirilgan). Faqat oqish toki yoki Zener teshiqlanishi o‘tadi.',
      en: 'Diode is reverse-biased (Anode ↔ Cathode swapped). Only leakage or Zener breakdown current flows.',
    };
  }

  return {
    validCircuit: true,
    warningMessage,
    primaryReadings: [
      { key: 'vd', label: { uz: 'Diod kuchlanishi V_D', en: 'Diode voltage V_D' }, value: Vd, unit: 'V', kind: 'simulated', precision: 3 },
      { key: 'id', label: { uz: 'Diod toki I_D', en: 'Diode current I_D' }, value: Id * 1000, unit: 'mA', kind: 'simulated', precision: 3 },
      { key: 'vr', label: { uz: 'Qarshilik kuchlanishi V_R', en: 'Resistor drop V_R' }, value: Vr, unit: 'V', kind: 'simulated', precision: 3 },
      { key: 'pd', label: { uz: 'Sochiluvchi quvvat P_D', en: 'Power dissipation P_D' }, value: PdMw, unit: 'mW', kind: 'simulated', precision: 2 },
      { key: 'vt', label: { uz: 'Issiqlik kuchlanishi V_T', en: 'Thermal voltage V_T' }, value: thermalVoltage(params.diodeTempC) * 1000, unit: 'mV', kind: 'theoretical', precision: 2 },
    ],
    theoreticalVsSim: [
      { label: { uz: 'V_D (kuchlanish)', en: 'V_D (voltage)' }, theoretical: VdTheo, simulated: Vd, unit: 'V', errorPercent: Math.abs(VdTheo) > 0.01 ? Math.abs(((Vd - VdTheo) / VdTheo) * 100) : 0 },
      { label: { uz: 'I_D (tok)', en: 'I_D (current)' }, theoretical: IdTheo * 1000, simulated: Id * 1000, unit: 'mA', errorPercent: Math.min(100, errPct) },
    ],
    scopeStats: {
      ch1Amp: ch1Stats.amp,
      ch1Rms: ch1Stats.rms,
      ch1Avg: ch1Stats.avg,
      ch1FreqHz: ch1Stats.freqHz,
      ch1PeriodMs: ch1Stats.periodMs,
      ch2Amp: ch2Stats.amp,
      ch2Rms: ch2Stats.rms,
    },
    dmmReadings: {
      VDC: { value: Vd, unit: 'V', status: 'ok' },
      VAC: { value: ch2Stats.amp / Math.SQRT2, unit: 'V', status: 'ok' },
      IDC: { value: Id * 1000, unit: 'mA', status: 'ok' },
      IAC: { value: Math.abs(Id * 1000) * 0.04, unit: 'mA', status: 'ok' },
      OHM: { value: Math.abs(Id) > 1e-6 ? Math.abs(Vd / Id) : 999999, unit: 'Ω', status: 'ok', note: { uz: 'Statik qarshilik V_D/I_D', en: 'Static resistance V_D/I_D' } },
      DIODE: { value: params.diodeReversed ? null : VfTheo, unit: 'V', status: params.diodeReversed ? 'na' : 'ok', note: params.diodeReversed ? { uz: 'OL (teskari ulanish)', en: 'OL (reverse bias)' } : { uz: 'To‘g‘ri kuchlanish tushishi', en: 'Forward diode test' } },
    },
    waveforms: {
      tMs,
      ch1,
      ch2,
      ch1Label: { uz: 'Manba (DC + 100 Hz sinov)', en: 'Source (DC + 100 Hz test)' },
      ch2Label: { uz: 'Diod kuchlanishi V_D', en: 'Diode voltage V_D' },
      ch1Unit: 'V',
      ch2Unit: 'V',
    },
    extra: {
      ledBrightness: params.diodeVariant === 'led' ? clamp(Id / 0.02, 0, 1) : 0,
      dynamicResistanceOhm: clamp((spec.n * thermalVoltage(params.diodeTempC)) / Math.max(Math.abs(Id), 1e-6), 0.1, 1e6),
    },
    xyCurves: [
      {
        id: 'diode-iv',
        title: { uz: 'Diodning volt-amper xarakteristikasi (VAX) va yuklama chizig‘i', en: 'Diode I–V Characteristic & Load Line' },
        xLabel: 'V_D',
        yLabel: 'I_D',
        xUnit: 'V',
        yUnit: 'mA',
        series: [
          { name: { uz: 'Shockley modeli (simulyatsiya)', en: 'Shockley model (simulated)' }, color: spec.color, points: ivPoints },
          { name: { uz: 'Yuklama chizig‘i (V_s − V_D)/R', en: 'Load line (V_s − V_D)/R' }, color: '#64748b', dashed: true, points: loadLine },
        ],
        operatingPoint: { x: Vd, y: clamp(Id * 1000, -40, 45), label: `Q (${Vd.toFixed(2)} V, ${(Id * 1000).toFixed(2)} mA)` },
      },
    ],
  };
}

// =========================================================================
// LAB 2: BJT (with Temperature Drift & Thermal Runaway) & FET TRANSISTORS
// =========================================================================
function solveBjtThermal(params: LabParameters, tempAmbC: number) {
  const polarity = params.transistorVariant === 'pnp' ? -1 : 1;
  const Rb = Math.max(100, params.bjtRb);
  const Rc = Math.max(10, params.bjtRc);
  const Vbb = Math.abs(params.bjtVbb);
  const Vcc = Math.abs(params.bjtVcc);

  // Iterative self-heating loop: Tj = Tamb + Pd * RthetaJA (capped at 200 C for numerical stability)
  let Tj = tempAmbC;
  let Vbe = 0.7;
  let Ib = 0;
  let Ic = 0;
  let Vce = Vcc;
  let beta = params.bjtBeta0;
  let Icbo = 15e-9; // 15 nA at 25 C
  let region: 'cutoff' | 'active' | 'saturation' = 'cutoff';

  for (let i = 0; i < 12; i++) {
    const dT = Tj - 25;
    Vbe = clamp(0.7 - 0.002 * dT, 0.3, 0.95);
    beta = clamp(params.bjtBeta0 * (1 + 0.006 * dT), 20, 900);
    Icbo = 15e-9 * Math.pow(2, dT / 10); // doubles every ~10°C
    const Iceo = (beta + 1) * Icbo;

    if (Vbb <= Vbe) {
      Ib = 0;
      Ic = clamp(Iceo, 0, Vcc / Rc);
      region = 'cutoff';
    } else {
      Ib = (Vbb - Vbe) / Rb;
      const IcActive = beta * Ib + Iceo;
      const IcSat = Math.max(0, (Vcc - 0.2) / Rc);
      if (IcActive >= IcSat) {
        Ic = IcSat;
        region = 'saturation';
      } else {
        Ic = IcActive;
        region = 'active';
      }
    }
    Vce = Math.max(0.2 * (region === 'saturation' ? 1 : 0), Vcc - Ic * Rc);
    const Pd = Vce * Ic + Vbe * Ib;
    const nextTj = clamp(tempAmbC + Pd * params.bjtThermalResistance, tempAmbC, 220);
    if (Math.abs(nextTj - Tj) < 0.05) {
      Tj = nextTj;
      break;
    }
    Tj = 0.6 * nextTj + 0.4 * Tj;
  }

  const PdMw = (Vce * Ic + Vbe * Ib) * 1000;
  const thermalRunaway = Tj > 135 || (params.bjtThermalResistance * (Vcc / 2) * ((beta + 1) * Icbo * Math.LN2) / 10 > 0.35);

  return {
    polarity,
    Tj,
    Vbe: polarity * Vbe,
    IbMa: polarity * Ib * 1000,
    IcMa: polarity * Ic * 1000,
    Vce: polarity * Vce,
    beta,
    IcboUa: Icbo * 1e6,
    PdMw,
    region,
    thermalRunaway,
  };
}

function simulateTransistors(params: LabParameters): SimulationMetrics {
  const isBjt = params.transistorVariant === 'npn' || params.transistorVariant === 'pnp';

  if (isBjt) {
    const q = solveBjtThermal(params, params.bjtTempC);
    const qRef = solveBjtThermal(params, 25);

    // Theoretical at 25°C without leakage/self-heating
    const VbeTheo = 0.7 * q.polarity;
    const IbTheo = Math.max(0, (Math.abs(params.bjtVbb) - 0.7) / Math.max(100, params.bjtRb));
    const IcTheo = Math.min(params.bjtBeta0 * IbTheo, Math.max(0, (params.bjtVcc - 0.2) / Math.max(10, params.bjtRc))) * q.polarity;

    // Curve 1: Output characteristics Ic vs Vce for 3 Ib steps
    const outCurves: SimulationMetrics['xyCurves'][number]['series'] = [];
    const baseIb = Math.max(Math.abs(q.IbMa), 0.02);
    const factors = [0.5, 1.0, 1.5];
    const colors = ['#64748b', '#0284c7', '#0f172a'];
    factors.forEach((f, idx) => {
      const ibA = (baseIb * f) / 1000;
      const pts: { x: number; y: number }[] = [];
      for (let k = 0; k <= 50; k++) {
        const vce = (params.bjtVcc * k) / 50;
        const satFactor = 1 - Math.exp(-vce / 0.25);
        const earlyFactor = 1 + vce / 80;
        const icMa = (q.beta * ibA + (q.beta + 1) * (q.IcboUa * 1e-6)) * satFactor * earlyFactor * 1000;
        pts.push({ x: vce, y: clamp(icMa, 0, 50) });
      }
      outCurves.push({
        name: { uz: `I_B = ${(baseIb * f).toFixed(3)} mA`, en: `I_B = ${(baseIb * f).toFixed(3)} mA` },
        color: colors[idx],
        dashed: idx === 0,
        points: pts,
      });
    });

    // Load line
    outCurves.push({
      name: { uz: 'Yuklama chizig‘i', en: 'Load line' },
      color: '#dc2626',
      dashed: true,
      points: [
        { x: 0, y: clamp((params.bjtVcc / Math.max(10, params.bjtRc)) * 1000, 0, 50) },
        { x: params.bjtVcc, y: 0 },
      ],
    });

    // Curve 2: Temperature Dependence (Ic & Vbe vs T_amb)
    const tempIcPts: { x: number; y: number }[] = [];
    const tempVbePts: { x: number; y: number }[] = [];
    for (let t = 0; t <= 125; t += 5) {
      const st = solveBjtThermal(params, t);
      tempIcPts.push({ x: t, y: Math.abs(st.IcMa) });
      tempVbePts.push({ x: t, y: Math.abs(st.Vbe) * 10 }); // scaled ×10 mV->V visual
    }

    // Small-signal AC test waveform on scope
    const durationMs = 10;
    const N = 140;
    const tMs: number[] = [];
    const ch1: number[] = [];
    const ch2: number[] = [];
    const gm = Math.abs(q.IcMa / 1000) / Math.max(0.01, thermalVoltage(q.Tj));
    const gain = q.region === 'active' ? -gm * params.bjtRc : -0.1;
    const gainClamped = clamp(gain, -30, 0);
    for (let i = 0; i < N; i++) {
      const t = (durationMs * i) / (N - 1);
      tMs.push(t);
      const vin = 0.05 * Math.sin((2 * Math.PI * 1000 * t) / 1000);
      const vout = clamp(Math.abs(q.Vce) + vin * gainClamped, 0.2, params.bjtVcc);
      ch1.push(vin * 10); // mV*10 display clarity -> labeled V (x10)
      ch2.push(vout);
    }
    const s1 = computeStats(ch1, durationMs);
    const s2 = computeStats(ch2, durationMs);

    const errIc = Math.abs(IcTheo) > 1e-6 ? Math.abs(((q.IcMa - IcTheo * 1000) / (IcTheo * 1000)) * 100) : 0;

    return {
      validCircuit: true,
      warningMessage: q.thermalRunaway
        ? {
            uz: `ISSIQLIK PROBOYI XAVFI (Thermal Runaway)! Kristal harorati T_j = ${q.Tj.toFixed(1)}°C ga yetdi. R_B yoki R_C ni oshiring, R_θJA ni kamaytiring.`,
            en: `THERMAL RUNAWAY RISK! Junction temperature reached T_j = ${q.Tj.toFixed(1)}°C. Increase R_B/R_C or improve heatsinking (lower R_θJA).`,
          }
        : q.region === 'saturation'
        ? {
            uz: 'Tranzistor to‘yinish (Saturation) rejimida. V_CE ≈ 0.2 V atrofida cheklangan.',
            en: 'Transistor is in Saturation region. V_CE is clamped near 0.2 V.',
          }
        : undefined,
      primaryReadings: [
        { key: 'vbe', label: { uz: 'V_BE (harorat bilan)', en: 'V_BE (with temp)' }, value: q.Vbe, unit: 'V', kind: 'simulated', precision: 3 },
        { key: 'ic', label: { uz: 'Kollektor toki I_C', en: 'Collector current I_C' }, value: q.IcMa, unit: 'mA', kind: 'simulated', precision: 3 },
        { key: 'ib', label: { uz: 'Baza toki I_B', en: 'Base current I_B' }, value: q.IbMa, unit: 'mA', kind: 'simulated', precision: 4 },
        { key: 'vce', label: { uz: 'V_CE kuchlanish', en: 'V_CE voltage' }, value: q.Vce, unit: 'V', kind: 'simulated', precision: 2 },
        { key: 'beta', label: { uz: 'Kuchaytirish β(T)', en: 'Current gain β(T)' }, value: q.beta, unit: '—', kind: 'simulated', precision: 1 },
        { key: 'tj', label: { uz: 'Kristal harorati T_j', en: 'Junction temp T_j' }, value: q.Tj, unit: '°C', kind: 'simulated', precision: 1 },
        { key: 'icbo', label: { uz: 'Oqish toki I_CBO(T)', en: 'Leakage I_CBO(T)' }, value: q.IcboUa, unit: 'µA', kind: 'theoretical', precision: 3 },
      ],
      theoreticalVsSim: [
        { label: { uz: 'I_C (25°C vs T_j)', en: 'I_C (25°C vs T_j)' }, theoretical: IcTheo * 1000, simulated: q.IcMa, unit: 'mA', errorPercent: Math.min(200, errIc) },
        { label: { uz: 'V_BE (25°C vs T_j)', en: 'V_BE (25°C vs T_j)' }, theoretical: VbeTheo, simulated: q.Vbe, unit: 'V', errorPercent: Math.abs(VbeTheo) > 0.01 ? Math.abs(((q.Vbe - VbeTheo) / VbeTheo) * 100) : 0 },
      ],
      scopeStats: {
        ch1Amp: s1.amp,
        ch1Rms: s1.rms,
        ch1Avg: s1.avg,
        ch1FreqHz: s1.freqHz,
        ch1PeriodMs: s1.periodMs,
        ch2Amp: s2.amp,
        ch2Rms: s2.rms,
      },
      dmmReadings: {
        VDC: { value: q.Vce, unit: 'V', status: 'ok', note: { uz: 'Kollektor-Emitter (V_CE)', en: 'Collector-Emitter (V_CE)' } },
        VAC: { value: s2.amp / Math.SQRT2, unit: 'V', status: 'ok' },
        IDC: { value: q.IcMa, unit: 'mA', status: 'ok', note: { uz: 'Kollektor toki (I_C)', en: 'Collector current (I_C)' } },
        IAC: { value: Math.abs(q.IcMa) * 0.03, unit: 'mA', status: 'ok' },
        OHM: { value: Math.abs(q.IcMa) > 1e-4 ? Math.abs(q.Vce / (q.IcMa / 1000)) : 999999, unit: 'Ω', status: 'ok' },
        DIODE: { value: Math.abs(q.Vbe), unit: 'V', status: 'ok', note: { uz: 'B-E o‘tish tushishi', en: 'B-E junction drop' } },
      },
      waveforms: {
        tMs,
        ch1,
        ch2,
        ch1Label: { uz: 'Kirish signali V_in (×10)', en: 'Input signal V_in (×10)' },
        ch2Label: { uz: 'Chiqish kuchlanishi V_C', en: 'Output voltage V_C' },
        ch1Unit: 'V',
        ch2Unit: 'V',
      },
      extra: {
        region: q.region,
        thermalRunaway: q.thermalRunaway,
        icDriftPct: Math.abs(qRef.IcMa) > 1e-4 ? ((Math.abs(q.IcMa) - Math.abs(qRef.IcMa)) / Math.abs(qRef.IcMa)) * 100 : 0,
        pdMw: q.PdMw,
        tj: q.Tj,
      },
      xyCurves: [
        {
          id: 'bjt-out',
          title: { uz: `BJT chiqish xarakteristikasi (I_C – V_CE), T_j = ${q.Tj.toFixed(1)}°C`, en: `BJT Output Characteristics (I_C – V_CE), T_j = ${q.Tj.toFixed(1)}°C` },
          xLabel: 'V_CE',
          yLabel: 'I_C',
          xUnit: 'V',
          yUnit: 'mA',
          series: outCurves,
          operatingPoint: { x: Math.abs(q.Vce), y: Math.abs(q.IcMa), label: `Q (${Math.abs(q.Vce).toFixed(2)} V, ${Math.abs(q.IcMa).toFixed(2)} mA)` },
        },
        {
          id: 'bjt-temp',
          title: { uz: 'Harorat ta’siri: I_C(T) o‘sishi va V_BE(T) pasayishi', en: 'Temperature Dependence: I_C(T) Drift & V_BE(T) Shift' },
          xLabel: 'T_amb',
          yLabel: 'I_C / 10·V_BE',
          xUnit: '°C',
          yUnit: 'mA',
          series: [
            { name: { uz: 'I_C (mA)', en: 'I_C (mA)' }, color: '#dc2626', points: tempIcPts },
            { name: { uz: '10 × V_BE (V)', en: '10 × V_BE (V)' }, color: '#0284c7', dashed: true, points: tempVbePts },
          ],
          operatingPoint: { x: params.bjtTempC, y: Math.abs(q.IcMa), label: `${params.bjtTempC}°C` },
        },
      ],
    };
  }

  // FET branch (JFET or n-MOSFET)
  const isJfet = params.transistorVariant === 'jfet';
  const Vgs = params.fetVgs;
  const Vds = Math.max(0, params.fetVds);
  let IdMa = 0;
  let region: 'cutoff' | 'triode' | 'saturation' = 'cutoff';
  const kn = 2.0; // mA/V^2 for MOSFET
  const Vth = params.fetVth;
  const Vp = Math.min(-0.5, params.fetVp);
  const Idss = params.fetIdssMa;
  const lambda = 0.02;

  if (isJfet) {
    if (Vgs <= Vp) {
      IdMa = 0;
      region = 'cutoff';
    } else {
      const Vov = Vgs - Vp;
      if (Vds < Vov) {
        IdMa = Idss * ((2 * Vov * Vds - Vds * Vds) / (Vp * Vp));
        region = 'triode';
      } else {
        IdMa = Idss * Math.pow(1 - Vgs / Vp, 2) * (1 + lambda * Vds);
        region = 'saturation';
      }
    }
  } else {
    if (Vgs <= Vth) {
      IdMa = 0;
      region = 'cutoff';
    } else {
      const Vov = Vgs - Vth;
      if (Vds < Vov) {
        IdMa = kn * (Vov * Vds - 0.5 * Vds * Vds);
        region = 'triode';
      } else {
        IdMa = 0.5 * kn * Vov * Vov * (1 + lambda * Vds);
        region = 'saturation';
      }
    }
  }

  const IdTheo = isJfet
    ? Vgs <= Vp ? 0 : Idss * Math.pow(1 - Vgs / Vp, 2)
    : Vgs <= Vth ? 0 : 0.5 * kn * Math.pow(Vgs - Vth, 2);

  // Output curves Id vs Vds
  const vgsSet = isJfet ? [0, -1, -2] : [Vth + 0.8, Vth + 1.6, Vth + 2.4];
  const outSeries = vgsSet.map((vg, idx) => {
    const pts: { x: number; y: number }[] = [];
    for (let k = 0; k <= 50; k++) {
      const vd = (15 * k) / 50;
      let id = 0;
      if (isJfet) {
        if (vg > Vp) {
          const ov = vg - Vp;
          id = vd < ov ? Idss * ((2 * ov * vd - vd * vd) / (Vp * Vp)) : Idss * Math.pow(1 - vg / Vp, 2) * (1 + lambda * vd);
        }
      } else {
        if (vg > Vth) {
          const ov = vg - Vth;
          id = vd < ov ? kn * (ov * vd - 0.5 * vd * vd) : 0.5 * kn * ov * ov * (1 + lambda * vd);
        }
      }
      pts.push({ x: vd, y: clamp(id, 0, 25) });
    }
    return {
      name: { uz: `V_GS = ${vg.toFixed(1)} V`, en: `V_GS = ${vg.toFixed(1)} V` },
      color: ['#64748b', '#0284c7', '#059669'][idx],
      dashed: idx === 0,
      points: pts,
    };
  });

  // Transfer curve Id vs Vgs
  const trPts: { x: number; y: number }[] = [];
  const xMin = isJfet ? -5 : 0;
  const xMax = isJfet ? 0.5 : 6;
  for (let i = 0; i <= 60; i++) {
    const vg = xMin + ((xMax - xMin) * i) / 60;
    const id = isJfet
      ? vg <= Vp ? 0 : Idss * Math.pow(1 - vg / Vp, 2)
      : vg <= Vth ? 0 : 0.5 * kn * Math.pow(vg - Vth, 2);
    trPts.push({ x: vg, y: clamp(id, 0, 25) });
  }

  const durationMs = 10;
  const tMs: number[] = [];
  const ch1: number[] = [];
  const ch2: number[] = [];
  const gmMs = isJfet
    ? Vgs > Vp ? (2 * Idss / Math.abs(Vp)) * (1 - Vgs / Vp) : 0
    : Vgs > Vth ? kn * (Vgs - Vth) : 0;
  for (let i = 0; i < 120; i++) {
    const t = (durationMs * i) / 119;
    tMs.push(t);
    const vgAc = 0.25 * Math.sin((2 * Math.PI * 1000 * t) / 1000);
    ch1.push(Vgs + vgAc);
    ch2.push(clamp(IdMa + gmMs * vgAc, 0, 25));
  }
  const s1 = computeStats(ch1, durationMs);
  const s2 = computeStats(ch2, durationMs);

  return {
    validCircuit: true,
    primaryReadings: [
      { key: 'id', label: { uz: 'Dren toki I_D', en: 'Drain current I_D' }, value: IdMa, unit: 'mA', kind: 'simulated', precision: 3 },
      { key: 'gm', label: { uz: 'O‘tkazuvchanlik g_m', en: 'Transconductance g_m' }, value: gmMs, unit: 'mS', kind: 'theoretical', precision: 2 },
      { key: 'vds', label: { uz: 'V_DS kuchlanish', en: 'V_DS voltage' }, value: Vds, unit: 'V', kind: 'simulated', precision: 2 },
      { key: 'pd', label: { uz: 'Quvvat P_D', en: 'Power P_D' }, value: IdMa * Vds, unit: 'mW', kind: 'simulated', precision: 2 },
    ],
    theoreticalVsSim: [
      {
        label: { uz: 'I_D (ideal vs λ-effekt)', en: 'I_D (ideal vs λ-effect)' },
        theoretical: IdTheo,
        simulated: IdMa,
        unit: 'mA',
        errorPercent: Math.abs(IdTheo) > 1e-4 ? Math.abs(((IdMa - IdTheo) / IdTheo) * 100) : 0,
      },
    ],
    scopeStats: {
      ch1Amp: s1.amp,
      ch1Rms: s1.rms,
      ch1Avg: s1.avg,
      ch1FreqHz: s1.freqHz,
      ch1PeriodMs: s1.periodMs,
      ch2Amp: s2.amp,
      ch2Rms: s2.rms,
    },
    dmmReadings: {
      VDC: { value: Vds, unit: 'V', status: 'ok' },
      VAC: { value: s1.amp / Math.SQRT2, unit: 'V', status: 'ok' },
      IDC: { value: IdMa, unit: 'mA', status: 'ok' },
      IAC: { value: s2.amp / Math.SQRT2, unit: 'mA', status: 'ok' },
      OHM: { value: IdMa > 1e-3 ? Vds / (IdMa / 1000) : 999999, unit: 'Ω', status: 'ok' },
      DIODE: { value: null, unit: 'V', status: 'na', note: { uz: 'FET zatvori izolyatsiyalangan', en: 'FET gate is high-Z' } },
    },
    waveforms: {
      tMs,
      ch1,
      ch2,
      ch1Label: { uz: 'V_GS signali', en: 'V_GS signal' },
      ch2Label: { uz: 'I_D javobi (mA)', en: 'I_D response (mA)' },
      ch1Unit: 'V',
      ch2Unit: 'mA',
    },
    extra: { region, thermalRunaway: false, tj: params.bjtTempC },
    xyCurves: [
      {
        id: 'fet-out',
        title: { uz: `${isJfet ? 'JFET' : 'n-MOSFET'} chiqish xarakteristikasi (I_D – V_DS)`, en: `${isJfet ? 'JFET' : 'n-MOSFET'} Output Characteristics (I_D – V_DS)` },
        xLabel: 'V_DS',
        yLabel: 'I_D',
        xUnit: 'V',
        yUnit: 'mA',
        series: outSeries,
        operatingPoint: { x: Vds, y: IdMa, label: `Q (${Vds.toFixed(1)} V, ${IdMa.toFixed(2)} mA)` },
      },
      {
        id: 'fet-transfer',
        title: { uz: 'O‘tish xarakteristikasi (I_D – V_GS)', en: 'Transfer Characteristic (I_D – V_GS)' },
        xLabel: 'V_GS',
        yLabel: 'I_D',
        xUnit: 'V',
        yUnit: 'mA',
        series: [{ name: { uz: 'I_D(V_GS)', en: 'I_D(V_GS)' }, color: '#0284c7', points: trPts }],
        operatingPoint: { x: Vgs, y: IdMa, label: `V_GS=${Vgs.toFixed(1)} V` },
      },
    ],
  };
}

// =========================================================================
// LAB 3: RECTIFIERS (Half-wave, Full-wave, Bridge + RC filter ODE)
// =========================================================================
function simulateRectifiers(params: LabParameters): SimulationMetrics {
  const f = clamp(params.rectFrequency, 20, 200);
  const VrmsIn = clamp(params.rectVacRms, 2, 24);
  const VpkIn = VrmsIn * Math.SQRT2;
  const RL = clamp(params.rectLoadR, 20, 10000);
  const C = params.rectCapEnabled ? clamp(params.rectFilterCapUf, 0, 4700) * 1e-6 : 0;
  const Vf = params.rectifierVariant === 'bridge' ? 1.4 : 0.7;
  const VpkOut = Math.max(0, VpkIn - Vf);

  const periodS = 1 / f;
  const cycles = 4; // simulate 4 cycles so capacitor reaches steady state
  const stepsPerCycle = 200;
  const totalSteps = cycles * stepsPerCycle;
  const dt = periodS / stepsPerCycle;

  let vCap = 0;
  const tMs: number[] = [];
  const ch1: number[] = [];
  const ch2: number[] = [];
  const steadyOut: number[] = [];

  for (let i = 0; i <= totalSteps; i++) {
    const t = i * dt;
    const vin = VpkIn * Math.sin(2 * Math.PI * f * t);
    let vRect = 0;
    if (params.rectifierVariant === 'half-wave') {
      vRect = Math.max(0, vin - Vf);
    } else {
      vRect = Math.max(0, Math.abs(vin) - Vf);
    }

    if (C > 0) {
      if (vRect >= vCap) {
        // Charging through small diode dynamic resistance (~1 Ohm)
        vCap = vRect;
      } else {
        // Exponential discharge through RL
        vCap = vCap * Math.exp(-dt / (RL * C));
      }
    } else {
      vCap = vRect;
    }

    // Record last 2 cycles for crisp oscilloscope window
    if (i >= totalSteps - 2 * stepsPerCycle) {
      tMs.push((t - (cycles - 2) * periodS) * 1000);
      ch1.push(vin);
      ch2.push(vCap);
      steadyOut.push(vCap);
    }
  }

  const maxOut = Math.max(...steadyOut);
  const minOut = Math.min(...steadyOut);
  const ripplePp = maxOut - minOut;
  const statsOut = computeStats(steadyOut, 2 * periodS * 1000);
  const rippleFactor = statsOut.avg > 0.01 ? (Math.sqrt(Math.max(0, statsOut.rms * statsOut.rms - statsOut.avg * statsOut.avg)) / statsOut.avg) : 0;

  // Theoretical formulas
  let VdcTheo = 0;
  let VrmsTheo = 0;
  let gammaTheo = 0;
  if (!params.rectCapEnabled || C === 0) {
    if (params.rectifierVariant === 'half-wave') {
      VdcTheo = VpkOut / Math.PI;
      VrmsTheo = VpkOut / 2;
      gammaTheo = 1.21;
    } else {
      VdcTheo = (2 * VpkOut) / Math.PI;
      VrmsTheo = VpkOut / Math.SQRT2;
      gammaTheo = 0.482;
    }
  } else {
    const k = params.rectifierVariant === 'half-wave' ? 1 : 2;
    const rippleApprox = VpkOut / (k * f * RL * C);
    VdcTheo = Math.max(0, VpkOut - rippleApprox / 2);
    gammaTheo = safeDiv(rippleApprox / (2 * Math.sqrt(3)), Math.max(VdcTheo, 0.05), 0);
    VrmsTheo = Math.sqrt(VdcTheo * VdcTheo + Math.pow(rippleApprox / (2 * Math.sqrt(3)), 2));
  }

  const piv = params.rectifierVariant === 'full-wave' ? 2 * VpkIn : VpkIn;
  const errVdc = VdcTheo > 0.05 ? Math.abs(((statsOut.avg - VdcTheo) / VdcTheo) * 100) : 0;

  // Ripple vs Capacitance curve
  const capCurve: { x: number; y: number }[] = [];
  for (let cUf = 10; cUf <= 1000; cUf += 30) {
    const k = params.rectifierVariant === 'half-wave' ? 1 : 2;
    const vrpp = Math.min(VpkOut, VpkOut / (k * f * RL * (cUf * 1e-6)));
    capCurve.push({ x: cUf, y: vrpp });
  }

  return {
    validCircuit: true,
    primaryReadings: [
      { key: 'vdc', label: { uz: 'O‘rtacha kuchlanish V_DC', en: 'Average DC voltage V_DC' }, value: statsOut.avg, unit: 'V', kind: 'simulated', precision: 2 },
      { key: 'vrms', label: { uz: 'Samarali qiymat V_RMS', en: 'Output RMS V_RMS' }, value: statsOut.rms, unit: 'V', kind: 'simulated', precision: 2 },
      { key: 'vrip', label: { uz: 'Pulsatsiya V_r(pp)', en: 'Ripple voltage V_r(pp)' }, value: ripplePp, unit: 'V', kind: 'simulated', precision: 2 },
      { key: 'gamma', label: { uz: 'Pulsatsiya koeff. γ', en: 'Ripple factor γ' }, value: rippleFactor * 100, unit: '%', kind: 'simulated', precision: 1 },
      { key: 'piv', label: { uz: 'Maks. teskari PIV', en: 'Peak Inverse Voltage PIV' }, value: piv, unit: 'V', kind: 'theoretical', precision: 1 },
    ],
    theoreticalVsSim: [
      { label: { uz: 'V_DC (o‘rtacha)', en: 'V_DC (average)' }, theoretical: VdcTheo, simulated: statsOut.avg, unit: 'V', errorPercent: Math.min(100, errVdc) },
      { label: { uz: 'V_RMS', en: 'V_RMS' }, theoretical: VrmsTheo, simulated: statsOut.rms, unit: 'V', errorPercent: VrmsTheo > 0.05 ? Math.min(100, Math.abs(((statsOut.rms - VrmsTheo) / VrmsTheo) * 100)) : 0 },
      { label: { uz: 'Pulsatsiya γ', en: 'Ripple factor γ' }, theoretical: gammaTheo * 100, simulated: rippleFactor * 100, unit: '%', errorPercent: gammaTheo > 0.01 ? Math.min(100, Math.abs(((rippleFactor - gammaTheo) / gammaTheo) * 100)) : 0 },
    ],
    scopeStats: {
      ch1Amp: VpkIn,
      ch1Rms: VrmsIn,
      ch1Avg: 0,
      ch1FreqHz: f,
      ch1PeriodMs: 1000 / f,
      ch2Amp: ripplePp / 2,
      ch2Rms: statsOut.rms,
    },
    dmmReadings: {
      VDC: { value: statsOut.avg, unit: 'V', status: 'ok' },
      VAC: { value: ripplePp / (2 * Math.sqrt(3)), unit: 'V', status: 'ok', note: { uz: 'Pulsatsiya AC tashkil etuvchisi', en: 'Ripple AC component' } },
      IDC: { value: (statsOut.avg / RL) * 1000, unit: 'mA', status: 'ok' },
      IAC: { value: ((ripplePp / (2 * Math.sqrt(3))) / RL) * 1000, unit: 'mA', status: 'ok' },
      OHM: { value: RL, unit: 'Ω', status: 'ok' },
      DIODE: { value: Vf, unit: 'V', status: 'ok' },
    },
    waveforms: {
      tMs,
      ch1,
      ch2,
      ch1Label: { uz: 'Kirish AC (V_in)', en: 'Input AC (V_in)' },
      ch2Label: { uz: 'Chiqish V_out', en: 'Output V_out' },
      ch1Unit: 'V',
      ch2Unit: 'V',
    },
    extra: { ripplePp, vpkOut: VpkOut, rippleFactor },
    xyCurves: [
      {
        id: 'rect-ripple',
        title: { uz: 'Filtr kondensatori C ga bog‘liq pulsatsiya V_r(pp)', en: 'Ripple Voltage V_r(pp) vs Filter Capacitance C' },
        xLabel: 'C',
        yLabel: 'V_r(pp)',
        xUnit: 'µF',
        yUnit: 'V',
        series: [{ name: { uz: 'Nazariy V_r(pp)', en: 'Theoretical V_r(pp)' }, color: '#0284c7', points: capCurve }],
        operatingPoint: params.rectCapEnabled
          ? { x: clamp(params.rectFilterCapUf, 10, 1000), y: clamp(ripplePp, 0, VpkOut), label: `${params.rectFilterCapUf} µF` }
          : undefined,
      },
    ],
  };
}

// =========================================================================
// LAB 4: TRIAC (SIMISTOR) PHASE CONTROL
// =========================================================================
function simulateTriac(params: LabParameters): SimulationMetrics {
  const f = clamp(params.triacFrequency, 40, 70);
  const Vrms = clamp(params.triacVacRms, 6, 24);
  const Vpk = Vrms * Math.SQRT2;
  const alphaDeg = clamp(params.triacFiringAngleDeg, 0, 175);
  const alphaRad = (alphaDeg * Math.PI) / 180;
  const R = clamp(params.triacLoadR, 10, 1000);
  const L = clamp(params.triacInductanceMh, 0, 120) * 1e-3;
  const omega = 2 * Math.PI * f;
  const Z = Math.sqrt(R * R + Math.pow(omega * L, 2));
  const phiLagRad = Math.atan2(omega * L, R);

  // Check gate trigger condition (typical small TRIAC I_GT ~ 10 mA)
  const gateThresholdMa = 10;
  const gateTriggered = params.triacGateCurrentMa >= gateThresholdMa;
  const iPeakLoadMa = (Vpk / Z) * 1000;
  const holdsOn = iPeakLoadMa > params.triacHoldingCurrentMa;

  const durationMs = (2 / f) * 1000; // 2 AC cycles
  const N = 240;
  const tMs: number[] = [];
  const ch1: number[] = [];
  const ch2: number[] = [];
  const currentWave: number[] = [];

  for (let i = 0; i < N; i++) {
    const t = (durationMs * i) / (N - 1);
    tMs.push(t);
    const theta = (omega * t) / 1000;
    const vin = Vpk * Math.sin(theta);
    const halfPhase = theta % Math.PI;
    const conducting =
      gateTriggered && holdsOn && (halfPhase >= alphaRad || (L > 0 && halfPhase < phiLagRad * 0.4 && theta > Math.PI));
    const vout = conducting ? vin - Math.sign(vin) * Math.min(Math.abs(vin), 1.1) : 0;
    ch1.push(vin);
    ch2.push(vout);
    currentWave.push(conducting ? (vout / Z) * 1000 : 0);
  }

  const sOut = computeStats(ch2, durationMs);
  const VrmsTheo =
    gateTriggered && holdsOn
      ? Vrms * Math.sqrt(1 - alphaRad / Math.PI + Math.sin(2 * alphaRad) / (2 * Math.PI))
      : 0;
  const Pout = (sOut.rms * sOut.rms) / R;
  const errVrms = VrmsTheo > 0.05 ? Math.abs(((sOut.rms - VrmsTheo) / VrmsTheo) * 100) : 0;

  // Curve: V_rms & Power vs Firing Angle α
  const vrmsCurve: { x: number; y: number }[] = [];
  const pwrCurve: { x: number; y: number }[] = [];
  for (let a = 0; a <= 175; a += 5) {
    const ar = (a * Math.PI) / 180;
    const vr = Vrms * Math.sqrt(Math.max(0, 1 - ar / Math.PI + Math.sin(2 * ar) / (2 * Math.PI)));
    vrmsCurve.push({ x: a, y: vr });
    pwrCurve.push({ x: a, y: (vr * vr) / R });
  }

  let warningMessage: SimulationMetrics['warningMessage'];
  if (!gateTriggered) {
    warningMessage = {
      uz: `Boshqaruv toki I_G (${params.triacGateCurrentMa} mA) ochish chegarasidan (${gateThresholdMa} mA) kichik. Simistor yopiq qolmoqda!`,
      en: `Gate current I_G (${params.triacGateCurrentMa} mA) is below trigger threshold (${gateThresholdMa} mA). TRIAC stays OFF.`,
    };
  } else if (!holdsOn) {
    warningMessage = {
      uz: `Yuklama toki (${iPeakLoadMa.toFixed(1)} mA) ushlab turish tokidan I_H (${params.triacHoldingCurrentMa} mA) past. Simistor qulflanmaydi.`,
      en: `Peak load current (${iPeakLoadMa.toFixed(1)} mA) is below holding current I_H (${params.triacHoldingCurrentMa} mA). TRIAC will not latch.`,
    };
  }

  return {
    validCircuit: true,
    errorCode: !gateTriggered ? 'insufficient_gate' : undefined,
    warningMessage,
    primaryReadings: [
      { key: 'vrms', label: { uz: 'Yuklama kuchlanishi V_RMS', en: 'Load RMS voltage V_RMS' }, value: sOut.rms, unit: 'V', kind: 'simulated', precision: 2 },
      { key: 'irms', label: { uz: 'Yuklama toki I_RMS', en: 'Load RMS current I_RMS' }, value: (sOut.rms / Z) * 1000, unit: 'mA', kind: 'simulated', precision: 1 },
      { key: 'power', label: { uz: 'O‘rtacha quvvat P', en: 'Load power P' }, value: Pout, unit: 'W', kind: 'simulated', precision: 3 },
      { key: 'cond', label: { uz: 'O‘tkazish burchagi θ_c', en: 'Conduction angle θ_c' }, value: gateTriggered && holdsOn ? 180 - alphaDeg : 0, unit: '°', kind: 'theoretical', precision: 0 },
      { key: 'alpha', label: { uz: 'Ochish burchagi α', en: 'Firing angle α' }, value: alphaDeg, unit: '°', kind: 'instrument', precision: 0 },
    ],
    theoreticalVsSim: [
      { label: { uz: 'V_RMS(α)', en: 'V_RMS(α)' }, theoretical: VrmsTheo, simulated: sOut.rms, unit: 'V', errorPercent: Math.min(100, errVrms) },
      { label: { uz: 'Quvvat P(α)', en: 'Power P(α)' }, theoretical: (VrmsTheo * VrmsTheo) / R, simulated: Pout, unit: 'W', errorPercent: VrmsTheo > 0.1 ? Math.min(100, Math.abs(((Pout - (VrmsTheo * VrmsTheo) / R) / ((VrmsTheo * VrmsTheo) / R)) * 100)) : 0 },
    ],
    scopeStats: {
      ch1Amp: Vpk,
      ch1Rms: Vrms,
      ch1Avg: 0,
      ch1FreqHz: f,
      ch1PeriodMs: 1000 / f,
      ch2Amp: sOut.amp,
      ch2Rms: sOut.rms,
    },
    dmmReadings: {
      VDC: { value: 0, unit: 'V', status: 'ok', note: { uz: 'Simmetrik AC (o‘rtacha = 0)', en: 'Symmetric AC (DC avg = 0)' } },
      VAC: { value: sOut.rms, unit: 'V', status: 'ok' },
      IDC: { value: 0, unit: 'mA', status: 'ok' },
      IAC: { value: (sOut.rms / Z) * 1000, unit: 'mA', status: 'ok' },
      OHM: { value: R, unit: 'Ω', status: 'ok' },
      DIODE: { value: null, unit: 'V', status: 'na', note: { uz: 'TRIAC ikki yo‘nalishli kalit', en: 'TRIAC is bidirectional' } },
    },
    waveforms: {
      tMs,
      ch1,
      ch2,
      ch1Label: { uz: 'Izolyatsiyalangan AC V_in', en: 'Isolated AC V_in' },
      ch2Label: { uz: 'Yuklama kuchlanishi V_load', en: 'Load voltage V_load' },
      ch1Unit: 'V',
      ch2Unit: 'V',
    },
    extra: {
      gateTriggered,
      holdsOn,
      powerFactor: safeDiv(sOut.rms, Vrms, 0),
      conductionDeg: gateTriggered && holdsOn ? 180 - alphaDeg : 0,
    },
    xyCurves: [
      {
        id: 'triac-alpha',
        title: { uz: 'V_RMS va quvvatning ochish burchagi α ga bog‘liqligi', en: 'Load V_RMS & Power vs Firing Angle α' },
        xLabel: 'α',
        yLabel: 'V_RMS',
        xUnit: '°',
        yUnit: 'V',
        series: [
          { name: { uz: 'V_RMS(α) [V]', en: 'V_RMS(α) [V]' }, color: '#0284c7', points: vrmsCurve },
          { name: { uz: 'Quvvat P(α) [W]', en: 'Power P(α) [W]' }, color: '#d97706', dashed: true, points: pwrCurve },
        ],
        operatingPoint: { x: alphaDeg, y: sOut.rms, label: `α=${alphaDeg}°, ${sOut.rms.toFixed(1)} V` },
      },
    ],
  };
}

// =========================================================================
// LAB 5: ELECTRONIC OSCILLATORS (RC Phase, LC, Wien Bridge, 555 Astable)
// =========================================================================
function simulateOscillators(params: LabParameters): SimulationMetrics {
  const R = clamp(params.oscR, 1000, 200000);
  const R2 = clamp(params.oscR2, 1000, 200000);
  const C = clamp(params.oscCnf, 1, 1000) * 1e-9;
  const L = clamp(params.oscLmH, 0.1, 100) * 1e-3;
  const Vcc = clamp(params.oscSupplyV, 5, 15);
  const gain = clamp(params.oscGain, 0.5, 50);

  let freqTheo = 0;
  let minGainReq = 1;
  let loopGainOk = true;
  let dutyCycle = 50;
  let durationMs = 5;
  const tMs: number[] = [];
  const ch1: number[] = [];
  const ch2: number[] = [];
  const N = 220;

  if (params.oscillatorVariant === 'rc-phase') {
    freqTheo = 1 / (2 * Math.PI * R * C * Math.sqrt(6));
    minGainReq = 29;
    loopGainOk = gain >= minGainReq;
    const growthRate = (gain - 29) * 0.12;
    durationMs = Math.min(200, Math.max(1, (4 / Math.max(1, freqTheo)) * 1000));
    for (let i = 0; i < N; i++) {
      const t = (durationMs * i) / (N - 1);
      tMs.push(t);
      const frac = i / (N - 1);
      const env = loopGainOk
        ? Math.min(Vcc * 0.42, 0.2 * Vcc * Math.exp(Math.min(4, growthRate * frac * 3)))
        : Vcc * 0.35 * Math.exp(-Math.abs(growthRate) * frac * 4 - frac * 2.5);
      const s = Math.sin((2 * Math.PI * freqTheo * t) / 1000);
      const raw = env * s;
      // Soft clipping at supply rails
      const out = Math.tanh(raw / (Vcc * 0.45)) * (Vcc * 0.45);
      ch1.push(out);
      ch2.push((env / 29) * Math.sin((2 * Math.PI * freqTheo * t) / 1000 + Math.PI));
    }
  } else if (params.oscillatorVariant === 'lc-colpitts') {
    const Ceq = C / 2; // two equal tank caps in series
    freqTheo = 1 / (2 * Math.PI * Math.sqrt(L * Ceq));
    minGainReq = 1.0;
    loopGainOk = gain >= 1.0;
    durationMs = Math.min(50, Math.max(0.05, (4 / Math.max(10, freqTheo)) * 1000));
    for (let i = 0; i < N; i++) {
      const t = (durationMs * i) / (N - 1);
      tMs.push(t);
      const frac = i / (N - 1);
      const env = loopGainOk
        ? Math.min(Vcc * 0.45, Vcc * 0.22 * (1 + (gain - 1) * 0.3 * frac))
        : Vcc * 0.4 * Math.exp(-3.5 * frac);
      ch1.push(env * Math.sin((2 * Math.PI * freqTheo * t) / 1000));
      ch2.push(env * 0.5 * Math.cos((2 * Math.PI * freqTheo * t) / 1000));
    }
  } else if (params.oscillatorVariant === 'wien-bridge') {
    freqTheo = 1 / (2 * Math.PI * R * C);
    minGainReq = 3.0;
    loopGainOk = gain >= 3.0;
    durationMs = Math.min(100, Math.max(0.2, (4 / Math.max(5, freqTheo)) * 1000));
    for (let i = 0; i < N; i++) {
      const t = (durationMs * i) / (N - 1);
      tMs.push(t);
      const frac = i / (N - 1);
      const env = loopGainOk
        ? Math.min(Vcc * 0.45, Vcc * 0.18 * Math.exp((gain - 3.0) * 1.4 * frac))
        : Vcc * 0.38 * Math.exp(-3.0 * frac);
      const val = env * Math.sin((2 * Math.PI * freqTheo * t) / 1000);
      ch1.push(clamp(val, -Vcc * 0.45, Vcc * 0.45));
      ch2.push(clamp(val / 3, -Vcc * 0.15, Vcc * 0.15));
    }
  } else {
    // 555 Timer Astable
    freqTheo = 1.44 / ((R + 2 * R2) * C);
    dutyCycle = ((R + R2) / (R + 2 * R2)) * 100;
    loopGainOk = true;
    const T_ms = (1 / Math.max(1, freqTheo)) * 1000;
    durationMs = T_ms * 3;
    const vHigh = Vcc * (2 / 3);
    const vLow = Vcc * (1 / 3);
    const tHighMs = 0.693 * (R + R2) * C * 1000;
    const tLowMs = 0.693 * R2 * C * 1000;
    for (let i = 0; i < N; i++) {
      const t = (durationMs * i) / (N - 1);
      tMs.push(t);
      const modT = t % (tHighMs + tLowMs);
      if (modT < tHighMs) {
        ch1.push(Vcc * 0.92);
        const p = modT / Math.max(1e-6, tHighMs);
        ch2.push(vLow + (vHigh - vLow) * (1 - Math.exp(-p * Math.LN2)) / 0.5);
      } else {
        ch1.push(0.15);
        const p = (modT - tHighMs) / Math.max(1e-6, tLowMs);
        ch2.push(vHigh - (vHigh - vLow) * (1 - Math.exp(-p * Math.LN2)) / 0.5);
      }
    }
  }

  const s1 = computeStats(ch1, durationMs);
  const fSim = loopGainOk ? (s1.freqHz > 0 ? s1.freqHz : freqTheo) : 0;
  const errF = freqTheo > 0 && fSim > 0 ? Math.abs(((fSim - freqTheo) / freqTheo) * 100) : 0;

  // Sensitivity curve: f vs C
  const fVsC: { x: number; y: number }[] = [];
  for (let cNf = 2; cNf <= 100; cNf += 4) {
    const cx = cNf * 1e-9;
    let fx = 0;
    if (params.oscillatorVariant === 'rc-phase') fx = 1 / (2 * Math.PI * R * cx * Math.sqrt(6));
    else if (params.oscillatorVariant === 'lc-colpitts') fx = 1 / (2 * Math.PI * Math.sqrt(L * (cx / 2)));
    else if (params.oscillatorVariant === 'wien-bridge') fx = 1 / (2 * Math.PI * R * cx);
    else fx = 1.44 / ((R + 2 * R2) * cx);
    fVsC.push({ x: cNf, y: fx / 1000 }); // kHz
  }

  return {
    validCircuit: true,
    errorCode: !loopGainOk ? 'insufficient_gain' : undefined,
    warningMessage: !loopGainOk
      ? {
          uz: `Barkgauzen sharti bajarilmadi! K_loop = ${gain.toFixed(1)} < ${minGainReq.toFixed(1)}. Tebranishlar so‘nmoqda.`,
          en: `Barkhausen criterion NOT met! Required gain ≥ ${minGainReq.toFixed(1)}, current = ${gain.toFixed(1)}. Oscillation decays.`,
        }
      : undefined,
    primaryReadings: [
      { key: 'f', label: { uz: 'Chastota f₀', en: 'Frequency f₀' }, value: freqTheo >= 1000 ? freqTheo / 1000 : freqTheo, unit: freqTheo >= 1000 ? 'kHz' : 'Hz', kind: 'theoretical', precision: 3 },
      { key: 'period', label: { uz: 'Davr T', en: 'Period T' }, value: (1 / Math.max(1e-3, freqTheo)) * 1000, unit: 'ms', kind: 'simulated', precision: 3 },
      { key: 'vamp', label: { uz: 'Amplituda V_pp', en: 'Peak-to-peak V_pp' }, value: s1.amp * 2, unit: 'V', kind: 'simulated', precision: 2 },
      { key: 'duty', label: { uz: 'To‘ldirish koeff. D', en: 'Duty cycle D' }, value: dutyCycle, unit: '%', kind: 'theoretical', precision: 1 },
      { key: 'bark', label: { uz: 'Barkgauzen A·β', en: 'Loop gain A·β' }, value: params.oscillatorVariant === 'timer-555' ? 1.0 : gain / minGainReq, unit: '×', kind: 'theoretical', precision: 2 },
    ],
    theoreticalVsSim: [
      { label: { uz: 'Chastota f₀', en: 'Frequency f₀' }, theoretical: freqTheo, simulated: fSim, unit: 'Hz', errorPercent: Math.min(100, errF) },
    ],
    scopeStats: {
      ch1Amp: s1.amp,
      ch1Rms: s1.rms,
      ch1Avg: s1.avg,
      ch1FreqHz: fSim,
      ch1PeriodMs: fSim > 0 ? 1000 / fSim : 0,
      ch2Amp: computeStats(ch2, durationMs).amp,
      ch2Rms: computeStats(ch2, durationMs).rms,
    },
    dmmReadings: {
      VDC: { value: s1.avg, unit: 'V', status: 'ok' },
      VAC: { value: s1.rms, unit: 'V', status: 'ok' },
      IDC: { value: 4.2 + Vcc * 0.4, unit: 'mA', status: 'ok', note: { uz: 'Ta’minot toki (taxminiy)', en: 'Supply current (est.)' } },
      IAC: { value: null, unit: 'mA', status: 'na', note: { uz: 'Bu modelda AC tok hisoblanmaydi', en: 'AC current is not modeled for oscillators' } },
      OHM: { value: R, unit: 'Ω', status: 'ok' },
      DIODE: { value: null, unit: 'V', status: 'na' },
    },
    waveforms: {
      tMs,
      ch1,
      ch2,
      ch1Label: params.oscillatorVariant === 'timer-555'
        ? { uz: 'Chiqish V_OUT (Pin 3)', en: 'Output V_OUT (Pin 3)' }
        : { uz: 'Chiqish signali V_out', en: 'Output signal V_out' },
      ch2Label: params.oscillatorVariant === 'timer-555'
        ? { uz: 'Kondensator kuchlanishi V_C', en: 'Capacitor voltage V_C' }
        : { uz: 'Teskari aloqa V_fb', en: 'Feedback signal V_fb' },
      ch1Unit: 'V',
      ch2Unit: 'V',
    },
    extra: { loopGainOk, freqHz: freqTheo, dutyCycle, minGainReq },
    xyCurves: [
      {
        id: 'osc-fc',
        title: { uz: 'Tebranish chastotasining sig‘im C ga bog‘liqligi', en: 'Oscillation Frequency vs Capacitance C' },
        xLabel: 'C',
        yLabel: 'f₀',
        xUnit: 'nF',
        yUnit: 'kHz',
        series: [{ name: { uz: 'f₀(C) [kHz]', en: 'f₀(C) [kHz]' }, color: '#0284c7', points: fVsC }],
        operatingPoint: { x: clamp(params.oscCnf, 2, 100), y: freqTheo / 1000, label: `${params.oscCnf} nF → ${(freqTheo / 1000).toFixed(2)} kHz` },
      },
    ],
  };
}

// =========================================================================
// MAIN DISPATCHER WITH CIRCUIT CONNECTIVITY VALIDATION
// =========================================================================
export function runSimulation(
  labId: LabId,
  params: LabParameters,
  wires: WireConnection[],
  probePlacement: ProbePlacement
): SimulationMetrics {
  // Check wire connectivity: if user deleted a required wire, return explicit open-circuit error!
  const missingRequired = wires.length === 0 || wires.filter((w) => w.requiredForCircuit).length < 2;
  if (missingRequired) {
    return makeOpenCircuitMetrics(
      'open_circuit',
      'Zanjir uzilgan (open circuit): asosiy ulash simlari yetishmayapti. O‘lchash asboblari soxta qiymat ko‘rsatmaydi.',
      'Open circuit detected: required jumper wires are missing. Instruments refuse to display fabricated readings.'
    );
  }

  if (probePlacement === 'open') {
    return makeOpenCircuitMetrics(
      'probe_open',
      'Prob ulanmagan (probe open): ossillograf yoki multimetr shupini faol tugunga ulang.',
      'Probe not connected: attach oscilloscope/DMM probe to an active circuit node.'
    );
  }

  if (probePlacement === 'shorted') {
    return makeOpenCircuitMetrics(
      'short_circuit',
      'Qisqa tutashuv aniqlandi! Manba himoyaga o‘tdi — simlar ulanishini tekshiring.',
      'Short circuit fault detected! Supply entered protection — verify wiring before resuming.'
    );
  }

  let result: SimulationMetrics;
  switch (labId) {
    case 'diodes':
      result = simulateDiodes(params);
      break;
    case 'transistors':
      result = simulateTransistors(params);
      break;
    case 'rectifiers':
      result = simulateRectifiers(params);
      break;
    case 'triac':
      result = simulateTriac(params);
      break;
    case 'oscillators':
      result = simulateOscillators(params);
      break;
  }

  if (probePlacement === 'reversed') {
    result.waveforms = {
      ...result.waveforms,
      ch1: result.waveforms.ch1.map((v) => -v),
      ch2: result.waveforms.ch2.map((v) => -v),
    };
    result.warningMessage = {
      uz: 'O‘lchov shuplari teskari qutbda ulangan (signal invers ko‘rsatilmoqda).',
      en: 'Test probes are connected in reverse polarity (displayed waveform is inverted).',
    };
  }

  return result;
}
