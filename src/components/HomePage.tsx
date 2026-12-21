import React from 'react';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { LabId, Language } from '../types/lab';
import { LAB_ORDER, LABS_CONTENT } from '../data/labsContent';
import { UI_TEXT } from '../i18n/translations';

interface HomePageProps {
  lang: Language;
  onOpenLab: (id: LabId) => void;
  onOpenTheory: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ lang, onOpenLab, onOpenTheory }) => {
  const t = UI_TEXT[lang];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Hero section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <p className="text-xs font-mono text-sky-700 tracking-wide">
            {lang === 'uz' ? 'Yarimo‘tkazgichlar fizikasi · Analog sxematexnika' : 'Semiconductor Physics · Analog Circuits'}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
            {t.home.title}
          </h1>
          <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
            {t.home.subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => onOpenLab('diodes')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              {t.home.primaryCta}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onOpenTheory}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-medium transition-colors whitespace-nowrap"
            >
              {t.home.secondaryCta}
            </button>
          </div>
        </div>

        {/* Clean visual schematic bench illustration */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <svg viewBox="0 0 380 220" className="w-full h-auto" aria-hidden="true">
            <defs>
              <pattern id="homeGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="380" height="220" fill="url(#homeGrid)" rx="8" />
            {/* Oscilloscope wave preview */}
            <rect x="24" y="22" width="332" height="104" rx="6" fill="#0b1521" />
            <line x1="24" y1="74" x2="356" y2="74" stroke="#334155" strokeWidth="1" />
            <path
              d="M 38 74 Q 70 28 102 74 T 166 74 T 230 74 T 294 74 T 346 74"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
            />
            <path
              d="M 38 74 L 70 40 L 102 74 L 134 74 L 166 40 L 198 74 L 230 74 L 262 40 L 294 74 L 326 74 L 346 52"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="2.2"
            />
            {/* Breadboard schematic strip */}
            <rect x="24" y="146" width="332" height="52" rx="6" fill="#f3f2ed" stroke="#cbd5e1" />
            <rect x="52" y="164" width="60" height="16" rx="2" fill="#e7cf9e" stroke="#475569" />
            <rect x="70" y="164" width="5" height="16" fill="#dc2626" />
            <rect x="81" y="164" width="5" height="16" fill="#ea580c" />
            <rect x="92" y="164" width="5" height="16" fill="#78350f" />
            <polygon points="170,158 170,186 196,172" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
            <line x1="196" y1="158" x2="196" y2="186" stroke="#0284c7" strokeWidth="2.5" />
            <circle cx="282" cy="172" r="18" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.8" />
            <text x="282" y="176" textAnchor="middle" fontSize="10" className="font-mono" fill="#0f172a">Q1</text>
            <line x1="112" y1="172" x2="170" y2="172" stroke="#0f172a" strokeWidth="1.8" />
            <line x1="196" y1="172" x2="264" y2="172" stroke="#0f172a" strokeWidth="1.8" />
          </svg>
          <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 font-mono">
            <span>5 Labs · UZ / EN</span>
            <span>≤ 24 V RMS Isolated</span>
          </div>
        </div>
      </section>

      {/* Five Labs Grid */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">{t.home.labsHeading}</h2>
            <p className="text-sm text-slate-600 mt-1 max-w-2xl">{t.home.labsDesc}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {LAB_ORDER.map((id) => {
            const lab = LABS_CONTENT[id];
            return (
              <button
                key={id}
                onClick={() => onOpenLab(id)}
                className="group text-left bg-white hover:bg-slate-50 border border-slate-200 hover:border-sky-400 rounded-xl p-5 flex flex-col justify-between transition-colors"
              >
                <div className="space-y-2">
                  <span className="text-xs font-mono text-sky-700 font-medium">
                    Lab {lab.number}
                  </span>
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-sky-700 transition-colors">
                    {lab.title[lang]}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {lab.summary[lang]}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-sky-700">
                  <span>{t.common.openLab}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Engineering features */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-200">
        {t.home.features.map((f, idx) => (
          <div key={idx} className="space-y-1.5">
            <h3 className="text-sm font-semibold text-slate-900">{`0${idx + 1}. ${f.title}`}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Safety Notice */}
      <section className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
        <div>
          <span className="font-semibold">{t.common.safetyTitle}: </span>
          <span>{t.common.safetyText}</span>
        </div>
      </section>
    </div>
  );
};
