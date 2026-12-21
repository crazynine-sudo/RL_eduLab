import React, { useMemo, useState } from 'react';
import {
  ComponentPart3D,
  LabId,
  LabParameters,
  Language,
  MeasurementRecord,
  NavPage,
  ProbePlacement,
  SavedLabReport,
  SimulationMetrics,
  WireConnection,
} from './types/lab';
import { DEFAULT_PARAMETERS, runSimulation } from './physics/models';
import { LAB_ORDER, LABS_CONTENT } from './data/labsContent';
import { UI_TEXT } from './i18n/translations';
import {
  loadCompletedSteps,
  loadLanguage,
  loadMeasurements,
  loadQuizScores,
  loadReports,
  saveCompletedSteps,
  saveLanguage,
  saveMeasurements,
  saveQuizScores,
  saveReports,
} from './utils/storageAndExport';
import { HomePage } from './components/HomePage';
import { WorkbenchPage } from './components/WorkbenchPage';
import { TheoryLibraryPage } from './components/TheoryLibraryPage';
import { ToolsPage } from './components/ToolsPage';
import { ReportsTasksPage } from './components/ReportsTasksPage';
import { AboutPage } from './components/AboutPage';
import { Logo } from './components/Logo';

export function App() {
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const [page, setPage] = useState<NavPage>('home');
  const [activeLabId, setActiveLabId] = useState<LabId>('diodes');
  const [params, setParams] = useState<LabParameters>(DEFAULT_PARAMETERS);
  const [running, setRunning] = useState<boolean>(true);
  const [probePlacement, setProbePlacement] = useState<ProbePlacement>('valid');

  // Keep per-lab 3D components and wires in state so switching labs or UZ/EN never loses work
  const [componentsByLab, setComponentsByLab] = useState<Record<LabId, ComponentPart3D[]>>(() => ({
    diodes: LABS_CONTENT.diodes.defaultParts(DEFAULT_PARAMETERS),
    transistors: LABS_CONTENT.transistors.defaultParts(DEFAULT_PARAMETERS),
    rectifiers: LABS_CONTENT.rectifiers.defaultParts(DEFAULT_PARAMETERS),
    triac: LABS_CONTENT.triac.defaultParts(DEFAULT_PARAMETERS),
    oscillators: LABS_CONTENT.oscillators.defaultParts(DEFAULT_PARAMETERS),
  }));

  const [wiresByLab, setWiresByLab] = useState<Record<LabId, WireConnection[]>>(() => ({
    diodes: LABS_CONTENT.diodes.defaultWires(),
    transistors: LABS_CONTENT.transistors.defaultWires(),
    rectifiers: LABS_CONTENT.rectifiers.defaultWires(),
    triac: LABS_CONTENT.triac.defaultWires(),
    oscillators: LABS_CONTENT.oscillators.defaultWires(),
  }));

  const [measurements, setMeasurements] = useState<MeasurementRecord[]>(() => loadMeasurements());
  const [reports, setReports] = useState<SavedLabReport[]>(() => loadReports());
  const [quizScores, setQuizScores] = useState<Record<string, number>>(() => loadQuizScores());
  const [completedSteps, setCompletedSteps] = useState<Record<LabId, number[]>>(() => loadCompletedSteps());

  const handleLanguageSwitch = (nextLang: Language) => {
    setLang(nextLang);
    saveLanguage(nextLang);
  };

  const handleParamsChange = (patch: Partial<LabParameters>) => {
    // Computed outside of the state updater: updaters must stay pure (React StrictMode runs them twice).
    const next: LabParameters = { ...params, ...patch };

    // Keep slider-bound values inside the valid range of the newly selected variant.
    if (patch.transistorVariant && patch.transistorVariant !== params.transistorVariant) {
      if (patch.transistorVariant === 'jfet' && next.fetVgs > 0) next.fetVgs = -1.0;
      if (patch.transistorVariant === 'mosfet' && next.fetVgs < 0) next.fetVgs = DEFAULT_PARAMETERS.fetVgs;
    }
    if (patch.oscillatorVariant && patch.oscillatorVariant !== params.oscillatorVariant) {
      if (patch.oscillatorVariant === 'rc-phase' && next.oscGain < 29) next.oscGain = 32;
      if (patch.oscillatorVariant !== 'rc-phase' && next.oscGain > 8) next.oscGain = DEFAULT_PARAMETERS.oscGain;
    }

    setParams(next);

    // Refresh primary DUT part type/value label inside current lab without losing user-placed parts
    setComponentsByLab((cb) => {
      const list = cb[activeLabId].map((part) => {
        if (activeLabId === 'diodes' && part.id === 'D1') {
          return {
            ...part,
            type: (next.diodeVariant === 'rectifier' ? 'diode' : next.diodeVariant) as ComponentPart3D['type'],
            valueLabel: next.diodeVariant === 'zener' ? `Zener ${next.diodeZenerVz}V` : next.diodeVariant.toUpperCase(),
            rotationY: next.diodeReversed ? Math.PI : 0,
          };
        }
        if (activeLabId === 'diodes' && part.id === 'R1') {
          return { ...part, valueLabel: `${next.diodeResistance} Ω` };
        }
        if (activeLabId === 'transistors' && part.id === 'Q1') {
          return {
            ...part,
            type: (next.transistorVariant === 'pnp' ? 'bjt-pnp' : next.transistorVariant === 'jfet' ? 'jfet' : next.transistorVariant === 'mosfet' ? 'mosfet' : 'bjt-npn') as ComponentPart3D['type'],
            valueLabel: next.transistorVariant.toUpperCase(),
          };
        }
        if (activeLabId === 'rectifiers' && part.id === 'C1') {
          return { ...part, valueLabel: `${next.rectFilterCapUf} µF` };
        }
        if (activeLabId === 'rectifiers' && part.id === 'RL') {
          return { ...part, valueLabel: `${next.rectLoadR} Ω` };
        }
        if (activeLabId === 'triac' && part.id === 'RL') {
          return { ...part, valueLabel: `${next.triacLoadR} Ω` };
        }
        if (activeLabId === 'oscillators' && part.id === 'C1') {
          return { ...part, valueLabel: `${next.oscCnf} nF` };
        }
        return part;
      });
      return { ...cb, [activeLabId]: list };
    });
  };

  const activeMetrics = useMemo(
    () => runSimulation(activeLabId, params, wiresByLab[activeLabId], probePlacement),
    [activeLabId, params, wiresByLab, probePlacement]
  );

  const metricsMap = useMemo(() => {
    const out = {} as Record<LabId, SimulationMetrics>;
    LAB_ORDER.forEach((id) => {
      out[id] = runSimulation(id, params, wiresByLab[id], 'valid');
    });
    return out;
  }, [params, wiresByLab]);

  const handleResetLab = () => {
    setParams(DEFAULT_PARAMETERS);
    setProbePlacement('valid');
    setComponentsByLab((prev) => ({
      ...prev,
      [activeLabId]: LABS_CONTENT[activeLabId].defaultParts(DEFAULT_PARAMETERS),
    }));
    setWiresByLab((prev) => ({
      ...prev,
      [activeLabId]: LABS_CONTENT[activeLabId].defaultWires(),
    }));
  };

  const handleAddComponent = (type: ComponentPart3D['type']) => {
    const idx = componentsByLab[activeLabId].length + 1;
    const newPart: ComponentPart3D = {
      id: `${type.toUpperCase()}_${idx}`,
      type,
      label: `X${idx}`,
      valueLabel: type === 'resistor' ? '1000 Ω' : type === 'capacitor-elec' ? '100 µF' : type,
      position: [(Math.random() - 0.5) * 2.6, 0, (Math.random() - 0.5) * 1.1],
      rotationY: 0,
      terminals: [
        { id: '1', name: '1', offset: [-0.35, 0.08, 0] },
        { id: '2', name: '2', offset: [0.35, 0.08, 0] },
      ],
      specs: { uz: 'Qo‘shimcha element', en: 'Added bench component' },
    };
    setComponentsByLab((prev) => ({
      ...prev,
      [activeLabId]: [...prev[activeLabId], newPart],
    }));
  };

  const handleMoveComp = (compId: string, x: number, z: number) => {
    setComponentsByLab((prev) => ({
      ...prev,
      [activeLabId]: prev[activeLabId].map((p) =>
        p.id === compId ? { ...p, position: [x, 0, z] } : p
      ),
    }));
  };

  const handleRotateComp = (compId: string) => {
    setComponentsByLab((prev) => ({
      ...prev,
      [activeLabId]: prev[activeLabId].map((p) =>
        p.id === compId ? { ...p, rotationY: p.rotationY + Math.PI / 2 } : p
      ),
    }));
  };

  const handleAddWire = (fromCompId: string, fromTerminal: string, toCompId: string, toTerminal: string) => {
    const colors = ['#0284c7', '#dc2626', '#059669', '#d97706', '#7c3aed'];
    const wire: WireConnection = {
      id: `w_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      fromCompId,
      fromTerminal,
      toCompId,
      toTerminal,
      color: colors[wiresByLab[activeLabId].length % colors.length],
      label: `${fromCompId}.${fromTerminal}→${toCompId}.${toTerminal}`,
      requiredForCircuit: true,
    };
    setWiresByLab((prev) => ({
      ...prev,
      [activeLabId]: [...prev[activeLabId], wire],
    }));
  };

  const handleRemoveWire = (wireId: string) => {
    setWiresByLab((prev) => ({
      ...prev,
      [activeLabId]: prev[activeLabId].filter((w) => w.id !== wireId),
    }));
  };

  const handleRecordMeasurement = () => {
    if (!activeMetrics.validCircuit || !activeMetrics.theoreticalVsSim.length) return;
    const primary = activeMetrics.theoreticalVsSim[0];
    const summary =
      activeLabId === 'diodes'
        ? `${params.diodeVariant}, V_s=${params.diodeVoltage}V, R=${params.diodeResistance}Ω, T=${params.diodeTempC}°C`
        : activeLabId === 'transistors'
        ? `${params.transistorVariant}, T_amb=${params.bjtTempC}°C, V_CC=${params.bjtVcc}V`
        : activeLabId === 'rectifiers'
        ? `${params.rectifierVariant}, V_in=${params.rectVacRms}V~, C=${params.rectCapEnabled ? params.rectFilterCapUf + 'µF' : 'OFF'}`
        : activeLabId === 'triac'
        ? `α=${params.triacFiringAngleDeg}°, V_in=${params.triacVacRms}V~, I_G=${params.triacGateCurrentMa}mA`
        : `${params.oscillatorVariant}, R=${params.oscR}Ω, C=${params.oscCnf}nF`;

    const rec: MeasurementRecord = {
      id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: new Date().toISOString(),
      labId: activeLabId,
      variant:
        activeLabId === 'diodes'
          ? params.diodeVariant
          : activeLabId === 'transistors'
          ? params.transistorVariant
          : activeLabId === 'rectifiers'
          ? params.rectifierVariant
          : activeLabId === 'triac'
          ? 'phase-control'
          : params.oscillatorVariant,
      parameterSummary: summary,
      theoreticalLabel: primary.label[lang],
      theoreticalValue: primary.theoretical,
      simulatedValue: primary.simulated,
      instrumentValue: primary.simulated,
      unit: primary.unit,
      errorPercent: primary.errorPercent,
      note: '',
    };
    const next = [rec, ...measurements];
    setMeasurements(next);
    saveMeasurements(next);
  };

  const handleDeleteMeasurement = (id: string) => {
    const next = measurements.filter((m) => m.id !== id);
    setMeasurements(next);
    saveMeasurements(next);
  };

  const handleClearMeasurements = () => {
    setMeasurements([]);
    saveMeasurements([]);
  };

  const handleSaveReport = (rep: SavedLabReport) => {
    const next = [rep, ...reports];
    setReports(next);
    saveReports(next);
  };

  const handleDeleteReport = (id: string) => {
    const next = reports.filter((r) => r.id !== id);
    setReports(next);
    saveReports(next);
  };

  const handleToggleStep = (stepIdx: number) => {
    setCompletedSteps((prev) => {
      const cur = prev[activeLabId] || [];
      const updated = cur.includes(stepIdx) ? cur.filter((i) => i !== stepIdx) : [...cur, stepIdx];
      const next = { ...prev, [activeLabId]: updated };
      saveCompletedSteps(next);
      return next;
    });
  };

  const handleSaveQuizScore = (scorePct: number) => {
    const next = { ...quizScores, [activeLabId]: scorePct };
    setQuizScores(next);
    saveQuizScores(next);
  };

  const t = UI_TEXT[lang];
  const navItems: { id: NavPage; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'labs', label: t.nav.labs },
    { id: 'theory', label: t.nav.theory },
    { id: 'tools', label: t.nav.tools },
    { id: 'reports', label: t.nav.reports },
    { id: 'about', label: t.nav.about },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-slate-900">
      {/* Clean single-row 3-zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 border-b border-slate-200 px-4 sm:px-6">
        <div className="max-w-[1440px] mx-auto h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            onClick={() => setPage('home')}
            className="whitespace-nowrap shrink-0"
            aria-label={t.brand}
          >
            <Logo />
          </button>

          {/* Zone 2: Primary navigation */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  page === item.id
                    ? 'text-slate-900 border-sky-600'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Language toggle (UZ | EN) */}
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200 shrink-0">
            <button
              onClick={() => handleLanguageSwitch('uz')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                lang === 'uz' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              UZ
            </button>
            <button
              onClick={() => handleLanguageSwitch('en')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Mobile nav row */}
        <nav className="flex md:hidden items-center gap-3 overflow-x-auto py-2 border-t border-slate-100 text-xs font-medium text-slate-600">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              className={`whitespace-nowrap shrink-0 px-2 py-1 rounded ${
                page === item.id ? 'bg-sky-50 text-sky-700 font-semibold' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {page === 'home' && (
          <HomePage
            lang={lang}
            onOpenLab={(id) => {
              setActiveLabId(id);
              setPage('labs');
            }}
            onOpenTheory={() => setPage('theory')}
          />
        )}

        {page === 'labs' && (
          <WorkbenchPage
            lang={lang}
            labId={activeLabId}
            onLabChange={setActiveLabId}
            params={params}
            onParamsChange={handleParamsChange}
            components={componentsByLab[activeLabId]}
            wires={wiresByLab[activeLabId]}
            metrics={activeMetrics}
            probePlacement={probePlacement}
            onProbePlacementChange={setProbePlacement}
            running={running}
            onToggleRunning={() => setRunning((r) => !r)}
            onResetLab={handleResetLab}
            onAddComponent={handleAddComponent}
            onMoveComp={handleMoveComp}
            onRotateComp={handleRotateComp}
            onAddWire={handleAddWire}
            onRemoveWire={handleRemoveWire}
            measurements={measurements}
            onRecordMeasurement={handleRecordMeasurement}
            onDeleteMeasurement={handleDeleteMeasurement}
            completedSteps={completedSteps[activeLabId] || []}
            onToggleStep={handleToggleStep}
            onSaveQuizScore={handleSaveQuizScore}
          />
        )}

        {page === 'theory' && (
          <TheoryLibraryPage
            lang={lang}
            params={params}
            metricsMap={metricsMap}
            onOpenLab={(id) => {
              setActiveLabId(id);
              setPage('labs');
            }}
          />
        )}

        {page === 'tools' && <ToolsPage lang={lang} />}

        {page === 'reports' && (
          <ReportsTasksPage
            lang={lang}
            activeLabId={activeLabId}
            params={params}
            measurements={measurements}
            reports={reports}
            quizScores={quizScores}
            completedSteps={completedSteps}
            onSaveReport={handleSaveReport}
            onDeleteReport={handleDeleteReport}
            onClearMeasurements={handleClearMeasurements}
          />
        )}

        {page === 'about' && <AboutPage lang={lang} />}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 py-4 text-xs text-slate-500">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>RL-Lab — {lang === 'uz' ? 'Universitet elektronika virtual laboratoriyasi' : 'University Electronics Virtual Laboratory'}</span>
          <span className="font-mono">{lang === 'uz' ? 'Izolyatsiyalangan past kuchlanish (≤ 24 V RMS)' : 'Isolated low-voltage simulation (≤ 24 V RMS)'}</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
