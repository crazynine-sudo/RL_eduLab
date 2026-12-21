export type Language = 'uz' | 'en';

export type NavPage =
  | 'home'
  | 'labs'
  | 'theory'
  | 'tools'
  | 'reports'
  | 'about';

export type LabId =
  | 'diodes'
  | 'transistors'
  | 'rectifiers'
  | 'triac'
  | 'oscillators';

export type DiodeVariant = 'rectifier' | 'zener' | 'schottky' | 'led' | 'photodiode';
export type TransistorVariant = 'npn' | 'pnp' | 'jfet' | 'mosfet';
export type RectifierVariant = 'half-wave' | 'full-wave' | 'bridge';
export type OscillatorVariant = 'rc-phase' | 'lc-colpitts' | 'wien-bridge' | 'timer-555';

export type DataKind = 'theoretical' | 'simulated' | 'instrument';

export type LocalizedText = {
  uz: string;
  en: string;
};

export interface LabParameters {
  // Lab 1: Diodes
  diodeVariant: DiodeVariant;
  diodeVoltage: number; // V source (-10 to +10 V)
  diodeResistance: number; // Ohm (10 to 10000)
  diodeTempC: number; // C (-20 to 125)
  diodeZenerVz: number; // V (3.3 to 12)
  diodeLightLux: number; // lux (0 to 10000) for photodiode
  diodeReversed: boolean;

  // Lab 2: Transistors (BJT & FET)
  transistorVariant: TransistorVariant;
  bjtVbb: number; // V (0 to 10)
  bjtRb: number; // Ohm (1000 to 200000)
  bjtVcc: number; // V (0 to 24)
  bjtRc: number; // Ohm (100 to 10000)
  bjtTempC: number; // C (0 to 125)
  bjtBeta0: number; // hFE at 25 C (50 to 400)
  bjtThermalResistance: number; // K/W (20 to 250)
  fetVgs: number; // V (-5 to 8)
  fetVds: number; // V (0 to 15)
  fetIdssMa: number; // mA (2 to 20)
  fetVp: number; // V (-6 to -1)
  fetVth: number; // V (1 to 4)

  // Lab 3: Rectifiers
  rectifierVariant: RectifierVariant;
  rectVacRms: number; // V RMS isolated low-voltage (3 to 24)
  rectFrequency: number; // Hz (20 to 200)
  rectLoadR: number; // Ohm (50 to 5000)
  rectFilterCapUf: number; // uF (0 to 2200)
  rectCapEnabled: boolean;

  // Lab 4: TRIAC
  triacVacRms: number; // V RMS isolated secondary (6 to 24)
  triacFrequency: number; // Hz (50 or 60)
  triacFiringAngleDeg: number; // deg (0 to 175)
  triacLoadR: number; // Ohm (10 to 500)
  triacInductanceMh: number; // mH (0 to 80)
  triacGateCurrentMa: number; // mA (0 to 50)
  triacHoldingCurrentMa: number; // mA (5 to 50)

  // Lab 5: Oscillators
  oscillatorVariant: OscillatorVariant;
  oscR: number; // Ohm (1000 to 100000)
  oscR2: number; // Ohm (for 555 timer or Wien Rf)
  oscCnf: number; // nF (1 to 1000)
  oscLmH: number; // mH (0.1 to 100)
  oscGain: number; // loop gain multiplier
  oscSupplyV: number; // V (5 to 15)
}

export interface ComponentPart3D {
  id: string;
  type:
    | 'resistor'
    | 'diode'
    | 'zener'
    | 'schottky'
    | 'led'
    | 'photodiode'
    | 'bjt-npn'
    | 'bjt-pnp'
    | 'jfet'
    | 'mosfet'
    | 'triac'
    | 'capacitor-elec'
    | 'capacitor-ceramic'
    | 'inductor'
    | 'ic-555';
  label: string;
  valueLabel: string;
  position: [number, number, number]; // local to breadboard center
  rotationY: number; // radians
  terminals: { id: string; name: string; offset: [number, number, number] }[];
  specs: LocalizedText;
  isDefault?: boolean;
}

export interface WireConnection {
  id: string;
  fromCompId: string;
  fromTerminal: string;
  toCompId: string;
  toTerminal: string;
  color: string;
  label: string;
  requiredForCircuit?: boolean;
}

export type ProbePlacement = 'valid' | 'open' | 'reversed' | 'shorted';

export type DmmMode = 'VDC' | 'VAC' | 'IDC' | 'IAC' | 'OHM' | 'DIODE';

export interface OscilloscopeSettings {
  running: boolean;
  timeDivMs: number;
  voltDiv: number;
  ch1Enabled: boolean;
  ch2Enabled: boolean;
  coupling: 'DC' | 'AC';
  triggerLevel: number;
}

export interface WaveformSeries {
  tMs: number[];
  ch1: number[];
  ch2: number[];
  ch1Label: LocalizedText;
  ch2Label: LocalizedText;
  ch1Unit: string;
  ch2Unit: string;
}

export interface SimulationMetrics {
  validCircuit: boolean;
  errorCode?: 'open_circuit' | 'short_circuit' | 'reversed_polarity' | 'insufficient_gate' | 'insufficient_gain' | 'thermal_runaway' | 'invalid_input' | 'probe_open';
  errorMessage?: LocalizedText;
  warningMessage?: LocalizedText;
  primaryReadings: {
    key: string;
    label: LocalizedText;
    value: number;
    unit: string;
    kind: DataKind;
    precision?: number;
  }[];
  theoreticalVsSim: {
    label: LocalizedText;
    theoretical: number;
    simulated: number;
    unit: string;
    errorPercent: number;
  }[];
  scopeStats: {
    ch1Amp: number;
    ch1Rms: number;
    ch1Avg: number;
    ch1FreqHz: number;
    ch1PeriodMs: number;
    ch2Amp: number;
    ch2Rms: number;
  };
  dmmReadings: Record<DmmMode, { value: number | null; unit: string; status: 'ok' | 'error' | 'na'; note?: LocalizedText }>;
  waveforms: WaveformSeries;
  extra: Record<string, number | string | boolean>;
  xyCurves: {
    id: string;
    title: LocalizedText;
    xLabel: string;
    yLabel: string;
    xUnit: string;
    yUnit: string;
    series: {
      name: LocalizedText;
      color: string;
      dashed?: boolean;
      points: { x: number; y: number }[];
    }[];
    operatingPoint?: { x: number; y: number; label: string };
  }[];
}

export interface MeasurementRecord {
  id: string;
  timestamp: string;
  labId: LabId;
  variant: string;
  parameterSummary: string;
  theoreticalLabel: string;
  theoreticalValue: number;
  simulatedValue: number;
  instrumentValue: number;
  unit: string;
  errorPercent: number;
  note: string;
}

export interface QuizQuestion {
  id: string;
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
  type: 'prelab' | 'quiz';
}

export interface FormulaEntry {
  id: string;
  labId: LabId;
  title: LocalizedText;
  latex: string;
  description: LocalizedText;
  symbols: { sym: string; meaning: LocalizedText; unit: string }[];
  keywords: string[];
}

export interface ProblemEntry {
  id: string;
  labId: LabId;
  level: 'basic' | 'intermediate' | 'advanced';
  title: LocalizedText;
  statement: LocalizedText;
  inputs: {
    key: string;
    label: LocalizedText;
    unit: string;
    defaultValue: number;
    min: number;
    max: number;
    step: number;
  }[];
  solve: (vals: Record<string, number>, lang: Language) => {
    steps: { title: string; latex: string; note: string }[];
    finalLabel: string;
    finalValue: string;
    unit: string;
  };
}

export interface SavedLabReport {
  id: string;
  createdAt: string;
  labId: LabId;
  studentName: string;
  groupName: string;
  observations: string;
  conclusions: string;
  parameters: LabParameters;
  measurements: MeasurementRecord[];
}
