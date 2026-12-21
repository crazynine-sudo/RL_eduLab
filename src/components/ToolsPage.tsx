import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { FORMULA_LIBRARY, PROBLEMS_LIBRARY } from '../data/formulasAndProblems';
import { Language } from '../types/lab';
import { UI_TEXT } from '../i18n/translations';
import { MathText } from './MathText';

interface ToolsPageProps {
  lang: Language;
}

export const ToolsPage: React.FC<ToolsPageProps> = ({ lang }) => {
  const t = UI_TEXT[lang];
  const [tab, setTab] = useState<'formulas' | 'solver'>('formulas');
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | 'basic' | 'intermediate' | 'advanced'>('all');
  const [activeProblemId, setActiveProblemId] = useState(PROBLEMS_LIBRARY[0].id);
  const [inputVals, setInputVals] = useState<Record<string, Record<string, number>>>(() => {
    const init: Record<string, Record<string, number>> = {};
    PROBLEMS_LIBRARY.forEach((p) => {
      init[p.id] = {};
      p.inputs.forEach((inp) => {
        init[p.id][inp.key] = inp.defaultValue;
      });
    });
    return init;
  });

  const filteredFormulas = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FORMULA_LIBRARY;
    return FORMULA_LIBRARY.filter(
      (f) =>
        f.title[lang].toLowerCase().includes(q) ||
        f.description[lang].toLowerCase().includes(q) ||
        f.keywords.some((k) => k.includes(q))
    );
  }, [query, lang]);

  const filteredProblems = useMemo(() => {
    if (levelFilter === 'all') return PROBLEMS_LIBRARY;
    return PROBLEMS_LIBRARY.filter((p) => p.level === levelFilter);
  }, [levelFilter]);

  const activeProblem = PROBLEMS_LIBRARY.find((p) => p.id === activeProblemId) || PROBLEMS_LIBRARY[0];
  const currentVals = inputVals[activeProblem.id] || {};
  const solution = activeProblem.solve(currentVals, lang);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            onClick={() => setTab('formulas')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium whitespace-nowrap ${
              tab === 'formulas' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {t.tools.formulaTab}
          </button>
          <button
            onClick={() => setTab('solver')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium whitespace-nowrap ${
              tab === 'solver' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {t.tools.solverTab}
          </button>
        </div>
      </div>

      {tab === 'formulas' ? (
        <div className="space-y-4">
          <div className="relative max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.tools.formulaSearchPlaceholder}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFormulas.map((f) => (
              <div key={f.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-sky-700 mb-1">{f.labId}</div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">{f.title[lang]}</h3>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <MathText latex={f.latex} display />
                  </div>
                  <p className="text-xs text-slate-600 mt-2">{f.description[lang]}</p>
                </div>
                <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-mono text-slate-500">
                  {f.symbols.map((s, idx) => (
                    <span key={idx}>{s.sym.replace(/[{}\\]/g, '')}: {s.unit}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {!filteredFormulas.length && (
            <div className="p-8 text-center text-sm text-slate-500 bg-white border border-slate-200 rounded-xl">
              {t.common.noData}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <div className="flex flex-wrap gap-1 p-1 bg-slate-200/70 rounded-lg">
              {(['all', 'basic', 'intermediate', 'advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setLevelFilter(lvl)}
                  className={`px-2.5 py-1 rounded text-xs font-medium whitespace-nowrap ${
                    levelFilter === lvl ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {t.common[lvl]}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {filteredProblems.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActiveProblemId(p.id)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-colors ${
                    activeProblem.id === p.id
                      ? 'bg-sky-50 border-sky-400'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-[11px] font-mono text-slate-500">
                    {t.common[p.level]} · {p.labId}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">{p.title[lang]}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <div className="text-xs font-mono text-sky-700">{t.common[activeProblem.level]}</div>
              <h2 className="text-xl font-bold text-slate-900 mt-0.5">{activeProblem.title[lang]}</h2>
              <p className="text-sm text-slate-600 mt-1.5">{activeProblem.statement[lang]}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
              {activeProblem.inputs.map((inp) => (
                <div key={inp.key} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{inp.label[lang]}</span>
                    <span className="font-mono text-slate-900 tabular-nums">
                      {(currentVals[inp.key] ?? inp.defaultValue)} {inp.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={inp.min}
                    max={inp.max}
                    step={inp.step}
                    value={currentVals[inp.key] ?? inp.defaultValue}
                    onChange={(e) =>
                      setInputVals((prev) => ({
                        ...prev,
                        [activeProblem.id]: {
                          ...prev[activeProblem.id],
                          [inp.key]: Number(e.target.value),
                        },
                      }))
                    }
                    className="lab-slider"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">{t.tools.stepsTitle}</h3>
              {solution.steps.map((st, idx) => (
                <div key={idx} className="p-3.5 rounded-lg border border-slate-200 bg-white">
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>{idx + 1}. {st.title}</span>
                    <span className="font-mono text-slate-500">{st.note}</span>
                  </div>
                  <MathText latex={st.latex} display />
                </div>
              ))}
            </div>

            <div className="p-4 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-between">
              <span className="text-sm font-semibold text-sky-900">{solution.finalLabel}</span>
              <span className="text-xl font-mono font-bold text-sky-900 tabular-nums">
                {solution.finalValue} <span className="text-xs font-medium">{solution.unit}</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
