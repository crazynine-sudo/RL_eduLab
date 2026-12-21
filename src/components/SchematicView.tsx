import React from 'react';
import {
  LabId,
  LabParameters,
  Language,
  ProbePlacement,
  SimulationMetrics,
} from '../types/lab';

interface SchematicViewProps {
  labId: LabId;
  params: LabParameters;
  metrics: SimulationMetrics;
  probePlacement: ProbePlacement;
  lang: Language;
}

export const SchematicView: React.FC<SchematicViewProps> = ({
  labId,
  params,
  metrics,
  probePlacement,
  lang,
}) => {
  const wireColor = metrics.validCircuit ? '#0f172a' : '#dc2626';
  const accent = '#0284c7';
  const warn = '#d97706';

  const renderDiodeSchematic = () => {
    const rev = params.diodeReversed;
    return (
      <g>
        {/* Closed loop */}
        <path d="M 80 210 L 80 80 L 210 80" fill="none" stroke={wireColor} strokeWidth="2.2" />
        <path d="M 290 80 L 420 80 L 420 130" fill="none" stroke={wireColor} strokeWidth="2.2" />
        <path d="M 420 200 L 420 210 L 80 210" fill="none" stroke={wireColor} strokeWidth="2.2" />

        {/* DC Source */}
        <circle cx="80" cy="145" r="24" fill="#fff" stroke={wireColor} strokeWidth="2.2" />
        <text x="80" y="139" textAnchor="middle" fontSize="14" fontWeight="700" fill={accent}>+</text>
        <text x="80" y="159" textAnchor="middle" fontSize="14" fontWeight="700" fill={wireColor}>−</text>
        <text x="42" y="140" textAnchor="end" fontSize="11" className="font-mono" fill="#334155">V_s</text>
        <text x="42" y="156" textAnchor="end" fontSize="11" className="font-mono" fill="#0f172a">{params.diodeVoltage.toFixed(1)} V</text>

        {/* Resistor R1 */}
        <rect x="210" y="68" width="80" height="24" fill="#fef3c7" stroke={wireColor} strokeWidth="2" rx="2" />
        <text x="250" y="58" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">R1 = {params.diodeResistance} Ω</text>

        {/* Diode symbol */}
        <g transform={`translate(420,165) rotate(${rev ? 270 : 90})`}>
          <line x1="-35" y1="0" x2="35" y2="0" stroke={wireColor} strokeWidth="2.2" />
          <polygon points="-14,-13 -14,13 12,0" fill="#e0f2fe" stroke={accent} strokeWidth="2" />
          <line x1="12" y1="-14" x2="12" y2="14" stroke={accent} strokeWidth="2.6" />
          {params.diodeVariant === 'zener' && (
            <polyline points="7,-18 12,-14 12,14 17,18" fill="none" stroke={warn} strokeWidth="2.2" />
          )}
          {params.diodeVariant === 'schottky' && (
            <polyline points="6,-15 12,-15 12,15 18,15" fill="none" stroke={accent} strokeWidth="2" />
          )}
        </g>
        <text x="454" y="158" fontSize="11" fontWeight="600" fill="#0f172a">D1 ({params.diodeVariant})</text>
        <text x="454" y="174" fontSize="11" className="font-mono" fill="#475569">
          {rev ? 'K ↑ A' : 'A ↓ K'}
        </text>
        {params.diodeVariant === 'led' && (
          <g stroke="#dc2626" strokeWidth="1.6">
            <line x1="444" y1="138" x2="458" y2="126" />
            <line x1="450" y1="146" x2="464" y2="134" />
          </g>
        )}

        {/* Ground */}
        <line x1="250" y1="210" x2="250" y2="226" stroke={wireColor} strokeWidth="2" />
        <line x1="234" y1="226" x2="266" y2="226" stroke={wireColor} strokeWidth="2" />
        <line x1="240" y1="232" x2="260" y2="232" stroke={wireColor} strokeWidth="2" />
      </g>
    );
  };

  const renderTransistorSchematic = () => {
    const isBjt = params.transistorVariant === 'npn' || params.transistorVariant === 'pnp';
    return (
      <g>
        {/* Input bias loop */}
        <path d="M 80 210 L 80 140 L 140 140" fill="none" stroke={wireColor} strokeWidth="2.2" />
        <path d="M 220 140 L 290 140" fill="none" stroke={wireColor} strokeWidth="2.2" />
        <rect x="140" y="128" width="80" height="24" fill="#fef3c7" stroke={wireColor} strokeWidth="2" rx="2" />
        <text x="180" y="120" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">
          {isBjt ? `R_B = ${(params.bjtRb / 1000).toFixed(1)}kΩ` : 'R_G'}
        </text>
        <text x="66" y="146" textAnchor="end" fontSize="11" className="font-mono" fill={accent}>
          {isBjt ? `V_BB ${params.bjtVbb}V` : `V_GS ${params.fetVgs}V`}
        </text>

        {/* Output collector/drain loop */}
        <path d="M 340 40 L 340 60" fill="none" stroke={wireColor} strokeWidth="2.2" />
        <rect x="328" y="60" width="24" height="52" fill="#fef3c7" stroke={wireColor} strokeWidth="2" rx="2" />
        <text x="364" y="88" fontSize="11" fontWeight="600" fill="#0f172a">
          {isBjt ? `R_C = ${params.bjtRc}Ω` : `R_D`}
        </text>
        <text x="340" y="30" textAnchor="middle" fontSize="11" className="font-mono" fontWeight="600" fill="#dc2626">
          +{isBjt ? `V_CC ${params.bjtVcc}V` : `V_DS ${params.fetVds}V`}
        </text>
        <path d="M 340 112 L 340 124" fill="none" stroke={wireColor} strokeWidth="2.2" />
        <path d="M 340 166 L 340 210 L 80 210" fill="none" stroke={wireColor} strokeWidth="2.2" />

        {/* Transistor circle */}
        <circle cx="325" cy="145" r="34" fill="#f8fafc" stroke={accent} strokeWidth="2" />
        <line x1="306" y1="126" x2="306" y2="164" stroke={wireColor} strokeWidth="3.2" />
        <line x1="290" y1="140" x2="306" y2="140" stroke={wireColor} strokeWidth="2.2" />
        <line x1="306" y1="135" x2="340" y2="124" stroke={wireColor} strokeWidth="2.2" />
        <line x1="306" y1="155" x2="340" y2="166" stroke={wireColor} strokeWidth="2.2" />
        <text x="372" y="142" fontSize="12" fontWeight="700" fill="#0f172a">Q1 ({params.transistorVariant.toUpperCase()})</text>
        <text x="372" y="159" fontSize="11" className="font-mono" fill={metrics.extra.thermalRunaway ? '#dc2626' : '#475569'}>
          T_j = {Number(metrics.extra.tj ?? 25).toFixed(1)}°C
        </text>

        {/* Ground */}
        <line x1="220" y1="210" x2="220" y2="224" stroke={wireColor} strokeWidth="2" />
        <line x1="206" y1="224" x2="234" y2="224" stroke={wireColor} strokeWidth="2" />
      </g>
    );
  };

  const renderRectifierSchematic = () => {
    const isBridge = params.rectifierVariant === 'bridge';
    return (
      <g>
        {/* AC Source */}
        <circle cx="80" cy="140" r="26" fill="#fff" stroke={wireColor} strokeWidth="2.2" />
        <path d="M 66 140 Q 73 126 80 140 T 94 140" fill="none" stroke={accent} strokeWidth="2.2" />
        <text x="80" y="182" textAnchor="middle" fontSize="11" className="font-mono" fill="#0f172a">
          {params.rectVacRms} V~ {params.rectFrequency}Hz
        </text>

        {/* Connections */}
        <path d="M 80 114 L 80 80 L 175 80" fill="none" stroke={wireColor} strokeWidth="2.2" />
        <path d="M 80 166 L 80 205 L 430 205" fill="none" stroke={wireColor} strokeWidth="2.2" />

        {/* Bridge block or single diode */}
        {isBridge ? (
          <g>
            <polygon points="175,140 230,85 285,140 230,195" fill="#f0f9ff" stroke={accent} strokeWidth="2.2" />
            <text x="230" y="136" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">BRIDGE</text>
            <text x="230" y="152" textAnchor="middle" fontSize="10" className="font-mono" fill="#475569">4×1N4007</text>
            <path d="M 285 140 L 320 140 L 320 80 L 430 80" fill="none" stroke={wireColor} strokeWidth="2.2" />
          </g>
        ) : (
          <g>
            <line x1="175" y1="80" x2="275" y2="80" stroke={wireColor} strokeWidth="2.2" />
            <polygon points="212,67 212,93 238,80" fill="#e0f2fe" stroke={accent} strokeWidth="2" />
            <line x1="238" y1="67" x2="238" y2="93" stroke={accent} strokeWidth="2.5" />
            <text x="225" y="57" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">
              {params.rectifierVariant === 'full-wave' ? '2×D (CT)' : 'D1 (1N4007)'}
            </text>
            <line x1="275" y1="80" x2="430" y2="80" stroke={wireColor} strokeWidth="2.2" />
          </g>
        )}

        {/* Filter Capacitor */}
        <line x1="355" y1="80" x2="355" y2="132" stroke={params.rectCapEnabled ? accent : '#cbd5e1'} strokeWidth="2.2" strokeDasharray={params.rectCapEnabled ? undefined : '4 3'} />
        <line x1="337" y1="132" x2="373" y2="132" stroke={params.rectCapEnabled ? accent : '#cbd5e1'} strokeWidth="3" />
        <line x1="337" y1="146" x2="373" y2="146" stroke={params.rectCapEnabled ? accent : '#cbd5e1'} strokeWidth="3" />
        <line x1="355" y1="146" x2="355" y2="205" stroke={params.rectCapEnabled ? accent : '#cbd5e1'} strokeWidth="2.2" strokeDasharray={params.rectCapEnabled ? undefined : '4 3'} />
        <text x="355" y="168" textAnchor="middle" fontSize="10" className="font-mono" fill={params.rectCapEnabled ? '#0f172a' : '#94a3b8'}>
          {params.rectCapEnabled ? `${params.rectFilterCapUf}µF` : 'OFF'}
        </text>

        {/* Load resistor R_L */}
        <line x1="430" y1="80" x2="430" y2="115" stroke={wireColor} strokeWidth="2.2" />
        <rect x="418" y="115" width="24" height="58" fill="#fef3c7" stroke={wireColor} strokeWidth="2" rx="2" />
        <line x1="430" y1="173" x2="430" y2="205" stroke={wireColor} strokeWidth="2.2" />
        <text x="454" y="148" fontSize="11" fontWeight="600" fill="#0f172a">R_L = {params.rectLoadR}Ω</text>
      </g>
    );
  };

  const renderTriacSchematic = () => (
    <g>
      <circle cx="80" cy="145" r="26" fill="#fff" stroke={wireColor} strokeWidth="2.2" />
      <path d="M 66 145 Q 73 131 80 145 T 94 145" fill="none" stroke={accent} strokeWidth="2.2" />
      <text x="80" y="188" textAnchor="middle" fontSize="10" className="font-mono" fill="#0f172a">
        {params.triacVacRms}V~ {params.triacFrequency}Hz
      </text>

      <path d="M 80 119 L 80 80 L 210 80" fill="none" stroke={wireColor} strokeWidth="2.2" />
      <path d="M 290 80 L 420 80 L 420 115" fill="none" stroke={wireColor} strokeWidth="2.2" />
      <path d="M 420 173 L 420 205 L 80 205 L 80 171" fill="none" stroke={wireColor} strokeWidth="2.2" />

      {/* TRIAC symbol */}
      <g transform="translate(250, 80)">
        <rect x="-40" y="-28" width="80" height="56" rx="6" fill="#f0f9ff" stroke={accent} strokeWidth="2" />
        <polygon points="-16,-14 -16,6 4,-4" fill={accent} />
        <polygon points="16,14 16,-6 -4,4" fill={accent} />
        <line x1="-40" y1="0" x2="-16" y2="0" stroke={wireColor} strokeWidth="2" />
        <line x1="16" y1="0" x2="40" y2="0" stroke={wireColor} strokeWidth="2" />
        <line x1="-10" y1="12" x2="-22" y2="38" stroke={warn} strokeWidth="2.2" />
        <text x="-22" y="54" textAnchor="middle" fontSize="10" className="font-mono" fill={warn}>
          G (α={params.triacFiringAngleDeg}°, I_G={params.triacGateCurrentMa}mA)
        </text>
        <text x="0" y="-36" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">BT136 (MT1 — MT2)</text>
      </g>

      {/* Load R_L */}
      <rect x="408" y="115" width="24" height="58" fill="#fef3c7" stroke={wireColor} strokeWidth="2" rx="2" />
      <text x="444" y="146" fontSize="11" fontWeight="600" fill="#0f172a">R_L = {params.triacLoadR}Ω</text>
      <text x="444" y="162" fontSize="10" className="font-mono" fill="#475569">L = {params.triacInductanceMh}mH</text>
    </g>
  );

  const renderOscillatorSchematic = () => (
    <g>
      <rect x="175" y="88" width="120" height="84" rx="6" fill="#f0f9ff" stroke={accent} strokeWidth="2.2" />
      <text x="235" y="124" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
        {params.oscillatorVariant === 'timer-555' ? 'NE555 ASTABLE' : params.oscillatorVariant.toUpperCase()}
      </text>
      <text x="235" y="144" textAnchor="middle" fontSize="10" className="font-mono" fill="#475569">
        V_CC = {params.oscSupplyV} V · Gain {params.oscGain.toFixed(1)}×
      </text>

      {/* Feedback loop */}
      <path d="M 295 130 L 420 130 L 420 205 L 110 205 L 110 130 L 175 130" fill="none" stroke={wireColor} strokeWidth="2" />
      <rect x="200" y="191" width="110" height="28" rx="4" fill="#fef3c7" stroke={warn} strokeWidth="1.8" />
      <text x="255" y="209" textAnchor="middle" fontSize="10" className="font-mono" fill="#0f172a">
        R={(params.oscR / 1000).toFixed(1)}kΩ · C={params.oscCnf}nF
      </text>
      <text x="360" y="120" textAnchor="middle" fontSize="11" className="font-mono" fontWeight="600" fill={accent}>
        V_out
      </text>
      <circle cx="420" cy="130" r="4" fill={accent} />
    </g>
  );

  return (
    <div className="flex flex-col h-full bg-white rounded-lg border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 bg-slate-50 text-xs">
        <span className="font-semibold text-slate-800">
          {lang === 'uz' ? 'Prinsipial sxema (3D bilan sinxron)' : 'Schematic Diagram (Synced with 3D Bench)'}
        </span>
        <span className={`font-mono font-medium ${metrics.validCircuit ? 'text-emerald-700' : 'text-red-600'}`}>
          {metrics.validCircuit
            ? `${lang === 'uz' ? 'Shup' : 'Probe'}: ${probePlacement.toUpperCase()}`
            : `${lang === 'uz' ? 'Xato' : 'Fault'}: ${metrics.errorCode}`}
        </span>
      </div>
      <div className="flex-1 flex items-center justify-center p-4 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:18px_18px]">
        <svg viewBox="0 0 540 250" className="w-full h-full max-h-[360px]" role="img" aria-label="Circuit Schematic">
          {labId === 'diodes' && renderDiodeSchematic()}
          {labId === 'transistors' && renderTransistorSchematic()}
          {labId === 'rectifiers' && renderRectifierSchematic()}
          {labId === 'triac' && renderTriacSchematic()}
          {labId === 'oscillators' && renderOscillatorSchematic()}
        </svg>
      </div>
      {!metrics.validCircuit && metrics.errorMessage && (
        <div className="px-4 py-2 bg-red-50 border-t border-red-200 text-xs text-red-700 font-medium">
          {metrics.errorMessage[lang]}
        </div>
      )}
    </div>
  );
};
