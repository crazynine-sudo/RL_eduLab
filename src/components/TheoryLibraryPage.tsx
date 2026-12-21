import React, { useState } from 'react';
import { LabId, LabParameters, Language, SimulationMetrics } from '../types/lab';
import { LAB_ORDER, LABS_CONTENT } from '../data/labsContent';
import { MathText } from './MathText';
import { SchematicView } from './SchematicView';

interface TheoryLibraryPageProps {
  lang: Language;
  params: LabParameters;
  metricsMap: Record<LabId, SimulationMetrics>;
  onOpenLab: (id: LabId) => void;
}

export const TheoryLibraryPage: React.FC<TheoryLibraryPageProps> = ({
  lang,
  params,
  metricsMap,
  onOpenLab,
}) => {
  const [activeId, setActiveId] = useState<LabId>('diodes');
  const lab = LABS_CONTENT[activeId];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {lang === 'uz' ? 'Nazariy ma’lumotlar kutubxonasi' : 'Theory & Device Physics Reference'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {lang === 'uz'
              ? 'Har bir laboratoriya uchun maqsad, tuzilish, KaTeX tenglamalar, birliklar va model cheklovlari.'
              : 'Objectives, device structure, KaTeX equations, symbol definitions, and model limitations for every lab.'}
          </p>
        </div>
        <button
          onClick={() => onOpenLab(activeId)}
          className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium whitespace-nowrap"
        >
          {lang === 'uz' ? '3D stolda sinash' : 'Open in 3D Workbench'}
        </button>
      </div>

      {/* Lab tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit">
        {LAB_ORDER.map((id) => (
          <button
            key={id}
            onClick={() => setActiveId(id)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              activeId === id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {LABS_CONTENT[id].number}. {LABS_CONTENT[id].shortTitle[lang]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">{lab.title[lang]}</h2>
            <p className="text-sm text-slate-600">{lab.summary[lang]}</p>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                {lang === 'uz' ? 'O‘quv maqsadlari' : 'Learning Objectives'}
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
                {lab.objectives.map((o, i) => <li key={i}>{o[lang]}</li>)}
              </ul>
            </div>

            {lab.theorySections.map((sec, i) => (
              <div key={i} className="pt-3 border-t border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900 mb-1.5">{sec.heading[lang]}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{sec.body[lang]}</p>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              {lang === 'uz' ? 'Asosiy tenglamalar' : 'Governing Equations'}
            </h3>
            {lab.equations.map((eq, i) => (
              <div key={i} className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-slate-700 mb-1">{eq.label[lang]}</div>
                <MathText latex={eq.latex} display />
                <div className="text-xs text-slate-500 mt-1">{eq.note[lang]}</div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h3 className="text-base font-semibold text-slate-900">
              {lang === 'uz' ? 'Yechilgan misol' : 'Worked Calculation'}
            </h3>
            <div className="text-sm font-medium text-slate-800">{lab.workedExample.title[lang]}</div>
            <div className="p-3 rounded-lg bg-sky-50 border border-sky-200">
              <MathText latex={lab.workedExample.latex} display />
            </div>
            <p className="text-sm text-slate-700">{lab.workedExample.explanation[lang]}</p>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="h-[310px]">
            <SchematicView
              labId={activeId}
              params={params}
              metrics={metricsMap[activeId]}
              probePlacement="valid"
              lang={lang}
            />
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">
              {lang === 'uz' ? 'Belgilar va SI birliklar' : 'Symbols & SI Units'}
            </h3>
            <table className="w-full text-xs">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-1.5 text-left">{lang === 'uz' ? 'Belgi' : 'Symbol'}</th>
                  <th className="py-1.5 text-left">{lang === 'uz' ? 'Ma’nosi' : 'Definition'}</th>
                  <th className="py-1.5 text-right">{lang === 'uz' ? 'Birlik' : 'Unit'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {lab.symbols.map((s, i) => (
                  <tr key={i}>
                    <td className="py-1.5 font-mono font-medium text-slate-900"><MathText latex={s.sym} /></td>
                    <td className="py-1.5 text-slate-700">{s.desc[lang]}</td>
                    <td className="py-1.5 text-right font-mono text-slate-500">{s.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 space-y-2">
            <h3 className="text-sm font-semibold text-amber-900">
              {lang === 'uz' ? 'Model cheklovlari' : 'Model Assumptions & Limitations'}
            </h3>
            <ul className="list-disc pl-5 text-xs text-amber-900 space-y-1">
              {lab.limitations.map((l, i) => <li key={i}>{l[lang]}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
