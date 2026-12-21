import React, { Suspense, lazy, useState } from 'react';
import {
  AlertTriangle,
  Cable,
  CheckCircle2,
  Download,
  Move,
  MousePointer2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react';
import {
  ComponentPart3D,
  DiodeVariant,
  DmmMode,
  LabId,
  LabParameters,
  Language,
  MeasurementRecord,
  OscillatorVariant,
  OscilloscopeSettings,
  ProbePlacement,
  RectifierVariant,
  SimulationMetrics,
  TransistorVariant,
  WireConnection,
} from '../types/lab';
import { LAB_ORDER, LABS_CONTENT } from '../data/labsContent';
import { UI_TEXT } from '../i18n/translations';
import type { CameraPreset, InteractionMode } from './three/LabViewport';

// three.js is ~1 MB: load it only when the 3D bench is actually opened.
const LabViewport = lazy(() =>
  import('./three/LabViewport').then((m) => ({ default: m.LabViewport }))
);
import { SchematicView } from './SchematicView';
import { InstrumentsPanel } from './InstrumentsPanel';
import { LiveCharts } from './LiveCharts';
import { MathText } from './MathText';
import { downloadCsv } from '../utils/storageAndExport';

interface WorkbenchPageProps {
  lang: Language;
  labId: LabId;
  onLabChange: (id: LabId) => void;
  params: LabParameters;
  onParamsChange: (patch: Partial<LabParameters>) => void;
  components: ComponentPart3D[];
  wires: WireConnection[];
  metrics: SimulationMetrics;
  probePlacement: ProbePlacement;
  onProbePlacementChange: (p: ProbePlacement) => void;
  running: boolean;
  onToggleRunning: () => void;
  onResetLab: () => void;
  onAddComponent: (type: ComponentPart3D['type']) => void;
  onMoveComp: (compId: string, x: number, z: number) => void;
  onRotateComp: (compId: string) => void;
  onAddWire: (fromCompId: string, fromTerminal: string, toCompId: string, toTerminal: string) => void;
  onRemoveWire: (wireId: string) => void;
  measurements: MeasurementRecord[];
  onRecordMeasurement: () => void;
  onDeleteMeasurement: (id: string) => void;
  completedSteps: number[];
  onToggleStep: (stepIdx: number) => void;
  onSaveQuizScore: (scorePct: number) => void;
}

type StageView = '3d' | 'schematic' | 'split';
type DockTab = 'instruments' | 'graphs' | 'measurements' | 'theory' | 'procedure' | 'quiz';

const SliderControl: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}> = ({ label, value, min, max, step, unit, onChange }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-xs">
      <span className="font-medium text-slate-700">{label}</span>
      <span className="font-mono font-semibold text-slate-900 tabular-nums">
        {Number.isInteger(step) ? value.toFixed(0) : value.toFixed(step < 0.1 ? 2 : 1)} {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="lab-slider"
    />
  </div>
);

export const WorkbenchPage: React.FC<WorkbenchPageProps> = ({
  lang,
  labId,
  onLabChange,
  params,
  onParamsChange,
  components,
  wires,
  metrics,
  probePlacement,
  onProbePlacementChange,
  running,
  onToggleRunning,
  onResetLab,
  onAddComponent,
  onMoveComp,
  onRotateComp,
  onAddWire,
  onRemoveWire,
  measurements,
  onRecordMeasurement,
  onDeleteMeasurement,
  completedSteps,
  onToggleStep,
  onSaveQuizScore,
}) => {
  const t = UI_TEXT[lang];
  const lab = LABS_CONTENT[labId];

  const [stageView, setStageView] = useState<StageView>('3d');
  const [dockTab, setDockTab] = useState<DockTab>('instruments');
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('select');
  const [selectedCompId, setSelectedCompId] = useState<string | null>(null);
  const [pendingWireStart, setPendingWireStart] = useState<{ compId: string; terminalId: string } | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  const [dmmMode, setDmmMode] = useState<DmmMode>('VDC');
  const [scope, setScope] = useState<OscilloscopeSettings>({
    running: true,
    timeDivMs: 5,
    voltDiv: 5,
    ch1Enabled: true,
    ch2Enabled: true,
    coupling: 'DC',
    triggerLevel: 0,
  });
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string>('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const handleTerminalClick = (compId: string, terminalId: string) => {
    if (!pendingWireStart) {
      setPendingWireStart({ compId, terminalId });
      return;
    }
    if (pendingWireStart.compId === compId && pendingWireStart.terminalId === terminalId) {
      setPendingWireStart(null);
      return;
    }
    onAddWire(pendingWireStart.compId, pendingWireStart.terminalId, compId, terminalId);
    setPendingWireStart(null);
    showToast(t.workbench.wireCreated);
  };

  const handleWireClick = (wireId: string) => {
    onRemoveWire(wireId);
    showToast(t.workbench.wireRemoved);
  };

  const selectedPart = components.find((c) => c.id === selectedCompId) || null;
  const labMeasurements = measurements.filter((m) => m.labId === labId);

  const psuVLabel =
    labId === 'diodes'
      ? `${params.diodeVoltage.toFixed(1)} V`
      : labId === 'transistors'
      ? `${params.transistorVariant === 'npn' || params.transistorVariant === 'pnp' ? params.bjtVcc.toFixed(1) : params.fetVds.toFixed(1)} V`
      : labId === 'rectifiers'
      ? `${params.rectVacRms.toFixed(1)} V~`
      : labId === 'triac'
      ? `${params.triacVacRms.toFixed(1)} V~`
      : `${params.oscSupplyV.toFixed(1)} V`;

  const psuILabel = metrics.validCircuit
    ? metrics.dmmReadings.IDC.value !== null
      ? `${Math.abs(metrics.dmmReadings.IDC.value).toFixed(1)} mA`
      : '0.0 mA'
    : 'TRIP';

  const renderParamControls = () => {
    if (labId === 'diodes') {
      const variants: { id: DiodeVariant; label: string }[] = [
        { id: 'rectifier', label: '1N4007' },
        { id: 'zener', label: 'Zener' },
        { id: 'schottky', label: 'Schottky' },
        { id: 'led', label: 'LED' },
        { id: 'photodiode', label: lang === 'uz' ? 'Fotodiod' : 'Photo' },
      ];
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-1">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => onParamsChange({ diodeVariant: v.id })}
                className={`px-2 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap ${
                  params.diodeVariant === v.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <SliderControl label="V_source" value={params.diodeVoltage} min={-10} max={10} step={0.1} unit="V" onChange={(v) => onParamsChange({ diodeVoltage: v })} />
          <SliderControl label="R_series" value={params.diodeResistance} min={50} max={4700} step={10} unit="Ω" onChange={(v) => onParamsChange({ diodeResistance: v })} />
          <SliderControl label={lang === 'uz' ? 'Harorat T' : 'Temperature T'} value={params.diodeTempC} min={-10} max={125} step={1} unit="°C" onChange={(v) => onParamsChange({ diodeTempC: v })} />
          {params.diodeVariant === 'zener' && (
            <SliderControl label="Zener V_Z" value={params.diodeZenerVz} min={3.3} max={10} step={0.1} unit="V" onChange={(v) => onParamsChange({ diodeZenerVz: v })} />
          )}
          {params.diodeVariant === 'photodiode' && (
            <SliderControl label={lang === 'uz' ? 'Yoritilganlik' : 'Illuminance'} value={params.diodeLightLux} min={0} max={10000} step={250} unit="lx" onChange={(v) => onParamsChange({ diodeLightLux: v })} />
          )}
          <label className="flex items-center justify-between text-xs pt-1 cursor-pointer">
            <span className="font-medium text-slate-700">
              {lang === 'uz' ? 'Teskari ulash (A ↔ K)' : 'Reverse bias (A ↔ K)'}
            </span>
            <input
              type="checkbox"
              checked={params.diodeReversed}
              onChange={(e) => onParamsChange({ diodeReversed: e.target.checked })}
              className="accent-sky-600 w-4 h-4"
            />
          </label>
        </div>
      );
    }

    if (labId === 'transistors') {
      const variants: { id: TransistorVariant; label: string }[] = [
        { id: 'npn', label: 'NPN' },
        { id: 'pnp', label: 'PNP' },
        { id: 'jfet', label: 'JFET' },
        { id: 'mosfet', label: 'MOSFET' },
      ];
      const isBjt = params.transistorVariant === 'npn' || params.transistorVariant === 'pnp';
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-1">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => onParamsChange({ transistorVariant: v.id })}
                className={`px-2 py-1.5 rounded text-xs font-medium whitespace-nowrap ${
                  params.transistorVariant === v.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          {isBjt ? (
            <>
              <SliderControl label="V_BB" value={params.bjtVbb} min={0} max={10} step={0.1} unit="V" onChange={(v) => onParamsChange({ bjtVbb: v })} />
              <SliderControl label="R_B" value={params.bjtRb} min={5000} max={150000} step={1000} unit="Ω" onChange={(v) => onParamsChange({ bjtRb: v })} />
              <SliderControl label="V_CC" value={params.bjtVcc} min={1} max={24} step={0.5} unit="V" onChange={(v) => onParamsChange({ bjtVcc: v })} />
              <SliderControl label="R_C" value={params.bjtRc} min={100} max={5000} step={50} unit="Ω" onChange={(v) => onParamsChange({ bjtRc: v })} />
              <div className="pt-2 border-t border-slate-200 space-y-2.5">
                <div className="text-[11px] font-semibold text-red-700">
                  {lang === 'uz' ? 'Harorat va Thermal Runaway' : 'Temperature & Thermal Runaway'}
                </div>
                <SliderControl label="T_amb" value={params.bjtTempC} min={0} max={125} step={1} unit="°C" onChange={(v) => onParamsChange({ bjtTempC: v })} />
                <SliderControl label="R_θJA" value={params.bjtThermalResistance} min={20} max={250} step={5} unit="K/W" onChange={(v) => onParamsChange({ bjtThermalResistance: v })} />
                <SliderControl label="β₀ (25°C)" value={params.bjtBeta0} min={50} max={350} step={10} unit="" onChange={(v) => onParamsChange({ bjtBeta0: v })} />
              </div>
            </>
          ) : (
            <>
              <SliderControl label="V_GS" value={params.fetVgs} min={params.transistorVariant === 'jfet' ? -5 : 0} max={params.transistorVariant === 'jfet' ? 0 : 7} step={0.1} unit="V" onChange={(v) => onParamsChange({ fetVgs: v })} />
              <SliderControl label="V_DS" value={params.fetVds} min={0} max={15} step={0.2} unit="V" onChange={(v) => onParamsChange({ fetVds: v })} />
              {params.transistorVariant === 'jfet' ? (
                <SliderControl label="I_DSS" value={params.fetIdssMa} min={2} max={20} step={0.5} unit="mA" onChange={(v) => onParamsChange({ fetIdssMa: v })} />
              ) : (
                <SliderControl label="V_th" value={params.fetVth} min={1} max={4} step={0.1} unit="V" onChange={(v) => onParamsChange({ fetVth: v })} />
              )}
            </>
          )}
        </div>
      );
    }

    if (labId === 'rectifiers') {
      const variants: { id: RectifierVariant; label: string }[] = [
        { id: 'half-wave', label: lang === 'uz' ? '1 yarim' : 'Half' },
        { id: 'full-wave', label: lang === 'uz' ? '2 yarim' : 'Full CT' },
        { id: 'bridge', label: lang === 'uz' ? 'Ko‘prik' : 'Bridge' },
      ];
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-1">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => onParamsChange({ rectifierVariant: v.id })}
                className={`px-2 py-1.5 rounded text-xs font-medium whitespace-nowrap ${
                  params.rectifierVariant === v.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          <SliderControl label="V_in (RMS)" value={params.rectVacRms} min={3} max={24} step={0.5} unit="V" onChange={(v) => onParamsChange({ rectVacRms: v })} />
          <SliderControl label="f" value={params.rectFrequency} min={20} max={150} step={5} unit="Hz" onChange={(v) => onParamsChange({ rectFrequency: v })} />
          <SliderControl label="R_L" value={params.rectLoadR} min={50} max={3000} step={25} unit="Ω" onChange={(v) => onParamsChange({ rectLoadR: v })} />
          <label className="flex items-center justify-between text-xs pt-1 cursor-pointer">
            <span className="font-medium text-slate-700">
              {lang === 'uz' ? 'Filtr kondensatori C' : 'Filter capacitor C'}
            </span>
            <input
              type="checkbox"
              checked={params.rectCapEnabled}
              onChange={(e) => onParamsChange({ rectCapEnabled: e.target.checked })}
              className="accent-sky-600 w-4 h-4"
            />
          </label>
          {params.rectCapEnabled && (
            <SliderControl label="C_filter" value={params.rectFilterCapUf} min={10} max={2200} step={10} unit="µF" onChange={(v) => onParamsChange({ rectFilterCapUf: v })} />
          )}
        </div>
      );
    }

    if (labId === 'triac') {
      return (
        <div className="space-y-3">
          <SliderControl label={lang === 'uz' ? 'Ochish burchagi α' : 'Firing angle α'} value={params.triacFiringAngleDeg} min={0} max={175} step={1} unit="°" onChange={(v) => onParamsChange({ triacFiringAngleDeg: v })} />
          <SliderControl label="V_in (isolated)" value={params.triacVacRms} min={6} max={24} step={0.5} unit="V" onChange={(v) => onParamsChange({ triacVacRms: v })} />
          <SliderControl label="I_G (Gate)" value={params.triacGateCurrentMa} min={0} max={45} step={1} unit="mA" onChange={(v) => onParamsChange({ triacGateCurrentMa: v })} />
          <SliderControl label="I_H (Holding)" value={params.triacHoldingCurrentMa} min={5} max={50} step={1} unit="mA" onChange={(v) => onParamsChange({ triacHoldingCurrentMa: v })} />
          <SliderControl label="R_L" value={params.triacLoadR} min={20} max={400} step={10} unit="Ω" onChange={(v) => onParamsChange({ triacLoadR: v })} />
          <SliderControl label="L_load" value={params.triacInductanceMh} min={0} max={80} step={2} unit="mH" onChange={(v) => onParamsChange({ triacInductanceMh: v })} />
        </div>
      );
    }

    // Oscillators
    const oscVariants: { id: OscillatorVariant; label: string }[] = [
      { id: 'rc-phase', label: 'RC' },
      { id: 'lc-colpitts', label: 'LC' },
      { id: 'wien-bridge', label: 'Wien' },
      { id: 'timer-555', label: 'NE555' },
    ];
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-4 gap-1">
          {oscVariants.map((v) => (
            <button
              key={v.id}
              onClick={() => onParamsChange({ oscillatorVariant: v.id })}
              className={`px-2 py-1.5 rounded text-xs font-medium whitespace-nowrap ${
                params.oscillatorVariant === v.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
        <SliderControl label="R₁" value={params.oscR} min={1000} max={100000} step={500} unit="Ω" onChange={(v) => onParamsChange({ oscR: v })} />
        {params.oscillatorVariant === 'timer-555' && (
          <SliderControl label="R₂" value={params.oscR2} min={1000} max={100000} step={500} unit="Ω" onChange={(v) => onParamsChange({ oscR2: v })} />
        )}
        <SliderControl label="C" value={params.oscCnf} min={1} max={500} step={1} unit="nF" onChange={(v) => onParamsChange({ oscCnf: v })} />
        {params.oscillatorVariant === 'lc-colpitts' && (
          <SliderControl label="L" value={params.oscLmH} min={0.5} max={50} step={0.5} unit="mH" onChange={(v) => onParamsChange({ oscLmH: v })} />
        )}
        {params.oscillatorVariant !== 'timer-555' && (
          <SliderControl
            label={lang === 'uz' ? 'Halqa kuchayishi A' : 'Loop Gain A'}
            value={params.oscGain}
            min={0.5}
            max={params.oscillatorVariant === 'rc-phase' ? 40 : 8}
            step={0.1}
            unit="×"
            onChange={(v) => onParamsChange({ oscGain: v })}
          />
        )}
        <SliderControl label="V_CC" value={params.oscSupplyV} min={5} max={15} step={0.5} unit="V" onChange={(v) => onParamsChange({ oscSupplyV: v })} />
      </div>
    );
  };

  const handleCheckQuiz = () => {
    const qs = lab.quizzes;
    const correct = qs.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
    const pct = Math.round((correct / qs.length) * 100);
    setQuizSubmitted((prev) => ({ ...prev, [labId]: true }));
    onSaveQuizScore(pct);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-4 space-y-4">
      {/* Compact Lab Selector & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {LAB_ORDER.map((id) => (
            <button
              key={id}
              onClick={() => {
                onLabChange(id);
                setSelectedCompId(null);
                setPendingWireStart(null);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                labId === id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {LABS_CONTENT[id].number}. {LABS_CONTENT[id].shortTitle[lang]}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onToggleRunning}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              running ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' : 'bg-sky-600 text-white hover:bg-sky-700'
            }`}
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {running ? t.common.pause : t.common.run}
          </button>
          <button
            onClick={onRecordMeasurement}
            disabled={!metrics.validCircuit}
            className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
          >
            {t.common.record}
          </button>
          <button
            onClick={onResetLab}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t.common.reset}
          </button>
        </div>
      </div>

      {/* Warning / Error Banner */}
      {(!metrics.validCircuit || metrics.warningMessage) && (
        <div
          className={`flex items-start gap-2.5 px-4 py-2.5 rounded-lg border text-xs font-medium ${
            !metrics.validCircuit
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{!metrics.validCircuit ? metrics.errorMessage?.[lang] : metrics.warningMessage?.[lang]}</span>
        </div>
      )}

      {toast && (
        <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium w-fit">
          {toast}
        </div>
      )}

      {/* Main Workbench Asymmetric Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Parameter Panel */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 space-y-4">
          <div>
            <div className="text-[11px] font-mono text-sky-700">Lab {lab.number}</div>
            <h2 className="text-sm font-bold text-slate-900 leading-snug">{lab.title[lang]}</h2>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-800 mb-2.5">{t.workbench.parameters}</h3>
            {renderParamControls()}
          </div>

          {/* Probe Placement (for testing error states!) */}
          <div className="pt-3 border-t border-slate-100 space-y-1.5">
            <label className="text-xs font-semibold text-slate-800 block">{t.workbench.probeLabel}</label>
            <select
              value={probePlacement}
              onChange={(e) => onProbePlacementChange(e.target.value as ProbePlacement)}
              className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-xs text-slate-800"
            >
              <option value="valid">{t.workbench.probeValid}</option>
              <option value="open">{t.workbench.probeOpen}</option>
              <option value="reversed">{t.workbench.probeReversed}</option>
              <option value="shorted">{t.workbench.probeShorted}</option>
            </select>
          </div>

          {/* Live Numeric Readout Cards */}
          <div className="pt-3 border-t border-slate-100 space-y-1.5">
            {metrics.primaryReadings.map((r) => (
              <div key={r.key} className="flex items-center justify-between text-xs py-1 border-b border-slate-50 last:border-none">
                <span className="text-slate-600 truncate pr-2">{r.label[lang]}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                  {r.value.toFixed(r.precision ?? 2)} <span className="text-[11px] font-normal text-slate-500">{r.unit}</span>
                </span>
              </div>
            ))}
          </div>
        </aside>

        {/* Main 3D / Schematic Viewport Stage */}
        <div className="lg:col-span-9 flex flex-col gap-3">
          {/* Toolbar above viewport */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs">
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
              {(['3d', 'schematic', 'split'] as StageView[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setStageView(v)}
                  className={`px-2.5 py-1 rounded font-medium whitespace-nowrap ${
                    stageView === v ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {v === '3d' ? t.workbench.view3d : v === 'schematic' ? t.workbench.viewSchematic : t.workbench.viewSplit}
                </button>
              ))}
            </div>

            {stageView !== 'schematic' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => {
                    setInteractionMode('select');
                    setPendingWireStart(null);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border whitespace-nowrap ${
                    interactionMode === 'select'
                      ? 'bg-sky-50 border-sky-400 text-sky-800 font-medium'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <MousePointer2 className="w-3.5 h-3.5" />
                  {t.workbench.selectMode}
                </button>
                <button
                  onClick={() => {
                    setInteractionMode('wire');
                    setPendingWireStart(null);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border whitespace-nowrap ${
                    interactionMode === 'wire'
                      ? 'bg-amber-50 border-amber-400 text-amber-800 font-medium'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <Cable className="w-3.5 h-3.5" />
                  {t.workbench.wireMode} ({wires.length})
                </button>
                <button
                  onClick={() => setInteractionMode('move')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border whitespace-nowrap ${
                    interactionMode === 'move'
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-800 font-medium'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <Move className="w-3.5 h-3.5" />
                  {t.workbench.moveMode}
                </button>
                {selectedPart && (
                  <button
                    onClick={() => onRotateComp(selectedPart.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    {t.workbench.rotatePart}
                  </button>
                )}
              </div>
            )}

            {stageView !== 'schematic' && (
              <div className="flex items-center gap-1">
                {(['overview', 'breadboard', 'instruments', 'side'] as CameraPreset[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setCameraPreset(p)}
                    className={`px-2 py-1 rounded text-[11px] font-mono capitalize whitespace-nowrap ${
                      cameraPreset === p ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>

          {interactionMode === 'wire' && stageView !== 'schematic' && (
            <div className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
              {t.workbench.wireHint}
            </div>
          )}

          {/* Stage area */}
          <div className={`grid gap-3 flex-1 min-h-[400px] ${stageView === 'split' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'}`}>
            {stageView !== 'schematic' && (
              <div className="h-[420px] xl:h-[460px] rounded-xl border border-slate-200 overflow-hidden bg-[#e6ecf2]">
                <Suspense
                  fallback={
                    <div className="w-full h-full flex items-center justify-center text-sm text-slate-500">
                      {lang === 'uz' ? '3D stol yuklanmoqda…' : 'Loading 3D bench…'}
                    </div>
                  }
                >
                <LabViewport
                  components={components}
                  wires={wires}
                  metrics={metrics}
                  dmmMode={dmmMode}
                  psuVoltageLabel={psuVLabel}
                  psuCurrentLabel={psuILabel}
                  selectedCompId={selectedCompId}
                  interactionMode={interactionMode}
                  pendingWireStart={pendingWireStart}
                  cameraPreset={cameraPreset}
                  running={running}
                  onSelectComp={setSelectedCompId}
                  onTerminalClick={handleTerminalClick}
                  onWireClick={handleWireClick}
                  onMoveComp={onMoveComp}
                />
                </Suspense>
              </div>
            )}
            {stageView !== '3d' && (
              <div className="h-[420px] xl:h-[460px]">
                <SchematicView
                  labId={labId}
                  params={params}
                  metrics={metrics}
                  probePlacement={probePlacement}
                  lang={lang}
                />
              </div>
            )}
          </div>

          {/* Component Tray & Selected Part Inspector Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-700 mr-1">{t.workbench.addComponent}:</span>
              {(
                [
                  { type: 'resistor', label: 'Resistor' },
                  { type: 'diode', label: 'Diode' },
                  { type: 'led', label: 'LED' },
                  { type: 'capacitor-elec', label: 'Cap' },
                  { type: 'inductor', label: 'Inductor' },
                ] as { type: ComponentPart3D['type']; label: string }[]
              ).map((item) => (
                <button
                  key={item.type}
                  onClick={() => onAddComponent(item.type)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" />
                  {item.label}
                </button>
              ))}
            </div>
            <div className="text-slate-600 font-mono">
              {selectedPart
                ? `${selectedPart.label} · ${selectedPart.valueLabel} · ${selectedPart.specs[lang]}`
                : t.workbench.noPartSelected}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Tabbed Dock: Instruments / Graphs / Measurements / Theory / Procedure / Quiz */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center gap-1 px-3 py-2 border-b border-slate-200 bg-slate-50">
          {(
            [
              'instruments',
              'graphs',
              'measurements',
              'theory',
              'procedure',
              'quiz',
            ] as DockTab[]
          ).map((tabKey) => (
            <button
              key={tabKey}
              onClick={() => setDockTab(tabKey)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                dockTab === tabKey
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.workbench.tabs[tabKey]}
              {tabKey === 'measurements' && labMeasurements.length > 0 ? ` (${labMeasurements.length})` : ''}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-5">
          {dockTab === 'instruments' && (
            <InstrumentsPanel
              metrics={metrics}
              scope={scope}
              onScopeChange={(patch) => setScope((prev) => ({ ...prev, ...patch }))}
              dmmMode={dmmMode}
              onDmmModeChange={setDmmMode}
              lang={lang}
            />
          )}

          {dockTab === 'graphs' && <LiveCharts metrics={metrics} lang={lang} />}

          {dockTab === 'measurements' && (
            <div className="space-y-4">
              {/* Live Theory vs Simulated comparison */}
              {metrics.theoreticalVsSim.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border border-slate-200">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3 text-left">{lang === 'uz' ? 'Kattalik' : 'Quantity'}</th>
                        <th className="py-2 px-3 text-right">{t.common.theoretical}</th>
                        <th className="py-2 px-3 text-right">{t.common.simulated}</th>
                        <th className="py-2 px-3 text-right">{t.common.errorPercent}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {metrics.theoreticalVsSim.map((row, i) => (
                        <tr key={i}>
                          <td className="py-2 px-3 font-sans font-medium text-slate-800">{row.label[lang]}</td>
                          <td className="py-2 px-3 text-right">{row.theoretical.toFixed(3)} {row.unit}</td>
                          <td className="py-2 px-3 text-right font-semibold text-sky-700">{row.simulated.toFixed(3)} {row.unit}</td>
                          <td className="py-2 px-3 text-right">{row.errorPercent.toFixed(2)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-900">
                  {lang === 'uz' ? 'Yozib olingan o‘lchovlar jadvali' : 'Recorded Measurement Log'}
                </h4>
                <button
                  onClick={() => downloadCsv(labMeasurements, `rl-lab_${labId}.csv`)}
                  disabled={!labMeasurements.length}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 disabled:opacity-40"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.common.exportCsv}
                </button>
              </div>

              {!labMeasurements.length ? (
                <div className="p-6 text-center text-sm text-slate-500 border border-dashed border-slate-300 rounded-lg">
                  {t.common.noData}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border border-slate-200">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-3 text-left">#</th>
                        <th className="py-2 px-3 text-left">{lang === 'uz' ? 'Parametrlar' : 'Parameters'}</th>
                        <th className="py-2 px-3 text-right">{t.common.theoretical}</th>
                        <th className="py-2 px-3 text-right">{t.common.simulated}</th>
                        <th className="py-2 px-3 text-right">{t.common.errorPercent}</th>
                        <th className="py-2 px-3 text-right"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {labMeasurements.map((m, idx) => (
                        <tr key={m.id}>
                          <td className="py-2 px-3">{idx + 1}</td>
                          <td className="py-2 px-3 font-sans text-slate-700">{m.parameterSummary}</td>
                          <td className="py-2 px-3 text-right">{m.theoreticalValue.toFixed(3)} {m.unit}</td>
                          <td className="py-2 px-3 text-right text-sky-700 font-semibold">{m.simulatedValue.toFixed(3)} {m.unit}</td>
                          <td className="py-2 px-3 text-right">{m.errorPercent.toFixed(2)}%</td>
                          <td className="py-2 px-3 text-right">
                            <button onClick={() => onDeleteMeasurement(m.id)} className="text-red-500 hover:text-red-700" aria-label={t.common.delete}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {dockTab === 'theory' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                {lab.theorySections.map((s, i) => (
                  <div key={i}>
                    <h4 className="text-sm font-semibold text-slate-900 mb-1">{s.heading[lang]}</h4>
                    <p className="text-sm text-slate-700 leading-relaxed">{s.body[lang]}</p>
                  </div>
                ))}
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong className="block mb-1">{lang === 'uz' ? 'Model cheklovlari:' : 'Model limitations:'}</strong>
                  {lab.limitations.map((l, i) => <div key={i}>• {l[lang]}</div>)}
                </div>
              </div>
              <div className="space-y-3">
                {lab.equations.map((eq, i) => (
                  <div key={i} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-xs font-semibold text-slate-700 mb-1">{eq.label[lang]}</div>
                    <MathText latex={eq.latex} display />
                    <div className="text-xs text-slate-500">{eq.note[lang]}</div>
                  </div>
                ))}
                <div className="p-3 rounded-lg bg-sky-50 border border-sky-200">
                  <div className="text-xs font-semibold text-sky-900 mb-1">{lab.workedExample.title[lang]}</div>
                  <MathText latex={lab.workedExample.latex} display />
                  <p className="text-xs text-sky-900 mt-1">{lab.workedExample.explanation[lang]}</p>
                </div>
              </div>
            </div>
          )}

          {dockTab === 'procedure' && (
            <div className="space-y-3">
              {lab.procedure.map((p, idx) => {
                const done = completedSteps.includes(idx);
                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-lg border transition-colors ${
                      done ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => onToggleStep(idx)}
                        className={`mt-0.5 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-300 hover:text-sky-600'}`}
                        aria-label={`Toggle step ${idx + 1}`}
                      >
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                      <div className="space-y-1 text-sm">
                        <div className="font-semibold text-slate-900">
                          {idx + 1}. {p.step[lang]}
                        </div>
                        <div className="text-xs text-slate-600">
                          <strong>{lang === 'uz' ? 'Amal:' : 'Action:'}</strong> {p.action[lang]}
                        </div>
                        <div className="text-xs text-slate-600">
                          <strong>{lang === 'uz' ? 'Kuzating:' : 'Observe:'}</strong> {p.observe[lang]}
                        </div>
                        <div className="text-xs text-sky-800">
                          <strong>{lang === 'uz' ? 'Sababi:' : 'Why:'}</strong> {p.why[lang]}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {dockTab === 'quiz' && (
            <div className="space-y-4 max-w-3xl">
              {lab.quizzes.map((q, qi) => {
                const picked = quizAnswers[q.id];
                const checked = Boolean(quizSubmitted[labId]);
                return (
                  <div key={q.id} className="p-4 rounded-lg border border-slate-200 space-y-2.5">
                    <div className="text-xs font-mono text-slate-500">
                      {q.type === 'prelab' ? (lang === 'uz' ? 'Tajribadan oldingi savol' : 'Pre-lab Question') : (lang === 'uz' ? 'Nazorat savoli' : 'Review Quiz')} #{qi + 1}
                    </div>
                    <div className="text-sm font-semibold text-slate-900">{q.question[lang]}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oi) => {
                        const isPicked = picked === oi;
                        const isRight = oi === q.correctIndex;
                        let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
                        if (checked && isRight) cls = 'bg-emerald-50 border-emerald-400 text-emerald-900 font-medium';
                        else if (checked && isPicked && !isRight) cls = 'bg-red-50 border-red-400 text-red-900';
                        else if (isPicked) cls = 'bg-sky-50 border-sky-400 text-sky-900 font-medium';
                        return (
                          <button
                            key={oi}
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                            className={`text-left px-3 py-2 rounded-md border text-xs transition-colors ${cls}`}
                          >
                            {opt[lang]}
                          </button>
                        );
                      })}
                    </div>
                    {checked && (
                      <div className="text-xs text-slate-600 pt-1">
                        {picked === q.correctIndex ? `✓ ${t.common.correct}: ` : `× ${t.common.incorrect}: `}
                        {q.explanation[lang]}
                      </div>
                    )}
                  </div>
                );
              })}
              <button
                onClick={handleCheckQuiz}
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
              >
                {t.common.submitQuiz}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
