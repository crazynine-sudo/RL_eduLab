import React, { useState } from 'react';
import { Language, SimulationMetrics } from '../types/lab';

interface LiveChartsProps {
  metrics: SimulationMetrics;
  lang: Language;
}

export const LiveCharts: React.FC<LiveChartsProps> = ({ metrics, lang }) => {
  const [hoverX, setHoverX] = useState<Record<string, number | null>>({});

  if (!metrics.validCircuit) {
    return (
      <div className="p-6 text-center rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
        {metrics.errorMessage?.[lang] || (lang === 'uz' ? 'Zanjir xatosi — grafik ko‘rsatilmaydi.' : 'Circuit fault — no waveform plotted.')}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {metrics.xyCurves.map((curve) => {
        const allX = curve.series.flatMap((s) => s.points.map((p) => p.x));
        const allY = curve.series.flatMap((s) => s.points.map((p) => p.y));
        const minX = Math.min(...allX, curve.operatingPoint?.x ?? Infinity);
        const maxX = Math.max(...allX, curve.operatingPoint?.x ?? -Infinity);
        const minY = Math.min(...allY, curve.operatingPoint?.y ?? Infinity);
        const maxY = Math.max(...allY, curve.operatingPoint?.y ?? -Infinity);
        const spanX = Math.max(1e-6, maxX - minX);
        const spanY = Math.max(1e-6, maxY - minY);

        const W = 520;
        const H = 260;
        const padL = 52;
        const padR = 18;
        const padT = 18;
        const padB = 38;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;

        const sx = (x: number) => padL + ((x - minX) / spanX) * plotW;
        const sy = (y: number) => padT + plotH - ((y - minY) / spanY) * plotH;

        const activeHover = hoverX[curve.id] ?? null;

        return (
          <div key={curve.id} className="bg-white border border-slate-200 rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h4 className="text-sm font-semibold text-slate-900">{curve.title[lang]}</h4>
              <span className="text-xs font-mono text-slate-500">
                {curve.yLabel} ({curve.yUnit}) vs {curve.xLabel} ({curve.xUnit})
              </span>
            </div>

            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto cursor-crosshair select-none"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const normX = ((e.clientX - rect.left) / rect.width) * W;
                const valX = minX + ((normX - padL) / plotW) * spanX;
                if (valX >= minX && valX <= maxX) {
                  setHoverX((prev) => ({ ...prev, [curve.id]: valX }));
                }
              }}
              onMouseLeave={() => setHoverX((prev) => ({ ...prev, [curve.id]: null }))}
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const gy = padT + plotH * (1 - t);
                const gx = padL + plotW * t;
                const yVal = minY + spanY * t;
                const xVal = minX + spanX * t;
                return (
                  <g key={t}>
                    <line x1={padL} y1={gy} x2={W - padR} y2={gy} stroke="#e2e8f0" strokeWidth="1" />
                    <text x={padL - 6} y={gy + 4} textAnchor="end" fontSize="10" className="font-mono" fill="#64748b">
                      {Math.abs(yVal) >= 100 ? yVal.toFixed(0) : yVal.toFixed(1)}
                    </text>
                    <line x1={gx} y1={padT} x2={gx} y2={padT + plotH} stroke="#f1f5f9" strokeWidth="1" />
                    <text x={gx} y={H - 18} textAnchor="middle" fontSize="10" className="font-mono" fill="#64748b">
                      {Math.abs(xVal) >= 100 ? xVal.toFixed(0) : xVal.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Zero axes */}
              {minY < 0 && maxY > 0 && (
                <line x1={padL} y1={sy(0)} x2={W - padR} y2={sy(0)} stroke="#94a3b8" strokeWidth="1.2" />
              )}
              {minX < 0 && maxX > 0 && (
                <line x1={sx(0)} y1={padT} x2={sx(0)} y2={padT + plotH} stroke="#94a3b8" strokeWidth="1.2" />
              )}

              {/* Data series */}
              {curve.series.map((s, sIdx) => {
                const d = s.points
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`)
                  .join(' ');
                return (
                  <path
                    key={sIdx}
                    d={d}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={s.dashed ? 1.8 : 2.4}
                    strokeDasharray={s.dashed ? '5 4' : undefined}
                  />
                );
              })}

              {/* Operating point marker */}
              {curve.operatingPoint && (
                <g>
                  <circle
                    cx={sx(curve.operatingPoint.x)}
                    cy={sy(curve.operatingPoint.y)}
                    r="5.5"
                    fill="#dc2626"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <text
                    x={Math.min(W - 95, Math.max(padL + 4, sx(curve.operatingPoint.x) + 8))}
                    y={Math.max(padT + 14, sy(curve.operatingPoint.y) - 8)}
                    fontSize="10"
                    fontWeight="600"
                    className="font-mono"
                    fill="#b91c1c"
                  >
                    {curve.operatingPoint.label}
                  </text>
                </g>
              )}

              {/* Crosshair */}
              {activeHover !== null && (
                <g>
                  <line
                    x1={sx(activeHover)}
                    y1={padT}
                    x2={sx(activeHover)}
                    y2={padT + plotH}
                    stroke="#0284c7"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL + 6}
                    y={padT + 12}
                    fontSize="10"
                    className="font-mono"
                    fill="#0284c7"
                  >
                    {curve.xLabel} = {activeHover.toFixed(2)} {curve.xUnit}
                  </text>
                </g>
              )}
            </svg>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-600">
              {curve.series.map((s, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-4 h-0.5"
                    style={{
                      backgroundColor: s.color,
                      borderTop: s.dashed ? `2px dashed ${s.color}` : undefined,
                    }}
                  />
                  <span>{s.name[lang]}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
