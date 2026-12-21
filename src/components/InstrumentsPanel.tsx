import React from 'react';
import {
  DmmMode,
  Language,
  OscilloscopeSettings,
  SimulationMetrics,
} from '../types/lab';

interface InstrumentsPanelProps {
  metrics: SimulationMetrics;
  scope: OscilloscopeSettings;
  onScopeChange: (next: Partial<OscilloscopeSettings>) => void;
  dmmMode: DmmMode;
  onDmmModeChange: (m: DmmMode) => void;
  lang: Language;
}

export const InstrumentsPanel: React.FC<InstrumentsPanelProps> = ({
  metrics,
  scope,
  onScopeChange,
  dmmMode,
  onDmmModeChange,
  lang,
}) => {
  const { waveforms, scopeStats } = metrics;
  const W = 560;
  const H = 220;

  const ch1Data = scope.coupling === 'AC'
    ? waveforms.ch1.map((v) => v - scopeStats.ch1Avg)
    : waveforms.ch1;
  const ch2Data = waveforms.ch2;

  const buildPath = (arr: number[], scaleVPerDiv: number) => {
    if (!arr.length || !metrics.validCircuit) return '';
    const vSpan = Math.max(0.5, scaleVPerDiv * 6);
    return arr
      .map((v, i) => {
        const x = (i / (arr.length - 1)) * (W - 16) + 8;
        const y = H / 2 - (v / vSpan) * (H * 0.85);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${Math.max(4, Math.min(H - 4, y)).toFixed(1)}`;
      })
      .join(' ');
  };

  const dmmEntry = metrics.dmmReadings[dmmMode];
  const dmmModes: DmmMode[] = ['VDC', 'VAC', 'IDC', 'IAC', 'OHM', 'DIODE'];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      {/* Dual-Channel Digital Oscilloscope */}
      <div className="xl:col-span-2 bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 bg-slate-50">
          <div className="text-xs font-semibold text-slate-900">
            {lang === 'uz' ? '2 kanalli raqamli ossillograf' : 'Dual-Channel Digital Oscilloscope'}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              onClick={() => onScopeChange({ ch1Enabled: !scope.ch1Enabled })}
              className={`px-2 py-1 rounded font-mono whitespace-nowrap ${
                scope.ch1Enabled ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              CH1
            </button>
            <button
              onClick={() => onScopeChange({ ch2Enabled: !scope.ch2Enabled })}
              className={`px-2 py-1 rounded font-mono whitespace-nowrap ${
                scope.ch2Enabled ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              CH2
            </button>
            <button
              onClick={() => onScopeChange({ coupling: scope.coupling === 'DC' ? 'AC' : 'DC' })}
              className="px-2 py-1 rounded bg-slate-200 text-slate-800 font-mono whitespace-nowrap"
            >
              {scope.coupling}
            </button>
            <select
              value={scope.voltDiv}
              onChange={(e) => onScopeChange({ voltDiv: Number(e.target.value) })}
              className="px-2 py-1 rounded border border-slate-300 bg-white font-mono text-slate-800"
              aria-label="Volts per division"
            >
              {[1, 2, 5, 10].map((v) => (
                <option key={v} value={v}>{v} V/div</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-[#09111a] p-2">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block" role="img" aria-label="Oscilloscope display">
            {/* Graticule */}
            {Array.from({ length: 9 }).map((_, i) => (
              <line
                key={`vx-${i}`}
                x1={(W * i) / 8}
                y1={0}
                x2={(W * i) / 8}
                y2={H}
                stroke="rgba(148,163,184,0.18)"
                strokeWidth="1"
              />
            ))}
            {Array.from({ length: 7 }).map((_, j) => (
              <line
                key={`hz-${j}`}
                x1={0}
                y1={(H * j) / 6}
                x2={W}
                y2={(H * j) / 6}
                stroke="rgba(148,163,184,0.18)"
                strokeWidth="1"
              />
            ))}
            <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="rgba(148,163,184,0.45)" strokeWidth="1" />
            <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="rgba(148,163,184,0.45)" strokeWidth="1" />

            {metrics.validCircuit ? (
              <>
                {scope.ch1Enabled && (
                  <path d={buildPath(ch1Data, scope.voltDiv)} fill="none" stroke="#38bdf8" strokeWidth="2.3" />
                )}
                {scope.ch2Enabled && (
                  <path d={buildPath(ch2Data, scope.voltDiv)} fill="none" stroke="#fbbf24" strokeWidth="2.3" />
                )}
              </>
            ) : (
              <text x={W / 2} y={H / 2} textAnchor="middle" fill="#ef4444" fontSize="14" className="font-mono">
                {lang === 'uz' ? 'SIGNAL YO‘Q / ZANJIR XATOSI' : 'NO SIGNAL / CIRCUIT FAULT'}
              </text>
            )}
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-xs font-mono tabular-nums">
          <div>
            <div className="text-slate-500">CH1 Amp</div>
            <div className="font-semibold text-sky-700">{scopeStats.ch1Amp.toFixed(2)} V</div>
          </div>
          <div>
            <div className="text-slate-500">CH1 RMS</div>
            <div className="font-semibold text-sky-700">{scopeStats.ch1Rms.toFixed(2)} V</div>
          </div>
          <div>
            <div className="text-slate-500">CH2 RMS</div>
            <div className="font-semibold text-amber-700">{scopeStats.ch2Rms.toFixed(2)} V</div>
          </div>
          <div>
            <div className="text-slate-500">{lang === 'uz' ? 'Davr T' : 'Period T'}</div>
            <div className="font-semibold text-slate-900">{scopeStats.ch1PeriodMs.toFixed(2)} ms</div>
          </div>
          <div>
            <div className="text-slate-500">{lang === 'uz' ? 'Chastota f' : 'Freq f'}</div>
            <div className="font-semibold text-slate-900">
              {scopeStats.ch1FreqHz >= 1000
                ? `${(scopeStats.ch1FreqHz / 1000).toFixed(2)} kHz`
                : `${scopeStats.ch1FreqHz.toFixed(1)} Hz`}
            </div>
          </div>
        </div>
      </div>

      {/* Digital Multimeter */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-semibold text-slate-900">
              {lang === 'uz' ? 'Raqamli multimetr (DMM)' : 'Digital Multimeter (DMM)'}
            </h4>
            <span className="text-[11px] font-mono text-slate-500">{lang === 'uz' ? 'Asbob ko‘rsatkichi' : 'Instrument'}</span>
          </div>

          <div className="rounded-md bg-[#b9c6b0] border-2 border-[#4d5948] px-4 py-4 font-mono tabular-nums text-right">
            <div className="flex items-center justify-between text-xs text-[#283324] mb-1">
              <span className="font-semibold">{dmmMode}</span>
              <span>{metrics.validCircuit ? dmmEntry.status.toUpperCase() : 'ERROR'}</span>
            </div>
            <div className="text-3xl font-bold text-[#141d13] tracking-tight">
              {!metrics.validCircuit || dmmEntry.status === 'error'
                ? 'ERR'
                : dmmEntry.value === null
                ? 'OL'
                : Math.abs(dmmEntry.value) >= 10000
                ? `${(dmmEntry.value / 1000).toFixed(2)} k`
                : dmmEntry.value.toFixed(3)}
              <span className="text-sm font-medium ml-1.5">{dmmEntry.unit}</span>
            </div>
          </div>

          {dmmEntry.note && (
            <p className="text-xs text-slate-600 mt-2">{dmmEntry.note[lang]}</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {dmmModes.map((m) => (
            <button
              key={m}
              onClick={() => onDmmModeChange(m)}
              className={`px-2 py-2 rounded text-xs font-mono font-medium transition-colors whitespace-nowrap ${
                dmmMode === m
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
