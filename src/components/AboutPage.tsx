import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { Language } from '../types/lab';
import { UI_TEXT } from '../i18n/translations';

interface AboutPageProps {
  lang: Language;
}

export const AboutPage: React.FC<AboutPageProps> = ({ lang }) => {
  const t = UI_TEXT[lang];
  const models = [
    {
      title: { uz: '1. Yarimo‘tkazgich diodlar', en: '1. Semiconductor Diodes' },
      desc: {
        uz: 'Shockley tenglamasi (I_s, n, V_T(T)), ketma-ket R_s qarshilik bisektsiya yechimi, Zener teshiqlanish tizzasi va fotodiod fototoki.',
        en: 'Shockley equation with thermal scaling V_T(T), series resistance solved via bisection, Zener reverse breakdown knee, and photodiode photocurrent.',
      },
    },
    {
      title: { uz: '2. BJT va FET tranzistorlar', en: '2. BJT & FET Transistors' },
      desc: {
        uz: 'NPN/PNP aktiv-to‘yinish-kesish rejimlari, iterativ o‘z-o‘zini qizdirish (T_j = T_amb + P_D·R_θJA), −2 mV/°C V_BE siljishi, I_CBO ikkilanishi va issiqlik qochishi detektori. JFET/MOSFET kvadratik va triod modellari.',
        en: 'NPN/PNP operating regions with iterative self-heating (T_j = T_amb + P_D·R_θJA), −2 mV/°C V_BE drift, I_CBO doubling, and runaway detection. JFET & n-MOSFET triode/saturation equations with λ modulation.',
      },
    },
    {
      title: { uz: '3. To‘g‘rilagichlar', en: '3. Rectifiers & Filtering' },
      desc: {
        uz: 'Ko‘prik, bir va ikki yarim davrli sxemalar uchun vaqt qadamli kondensator zaryadlanish/razryadlanish ODE simulyatsiyasi (τ = R_L·C).',
        en: 'Time-stepped ODE simulation of capacitor charging and exponential discharge (τ = R_L·C) across half-wave, center-tapped, and bridge rectifiers.',
      },
    },
    {
      title: { uz: '4. Simistor (TRIAC)', en: '4. TRIAC Phase Control' },
      desc: {
        uz: 'Ochish burchagi α, gate toki I_GT qulflanish sharti, ushlab turish toki I_H va noldan o‘tishda o‘chish.',
        en: 'Firing angle α chopping, gate trigger threshold I_GT, holding current I_H check, and natural zero-crossing commutation.',
      },
    },
    {
      title: { uz: '5. Generatorlar', en: '5. Oscillators' },
      desc: {
        uz: 'RC fazaviy surilish, LC Colpitts, Vin ko‘prigi va NE555 astable chastotasi, to‘ldirish koeffitsienti hamda Barkgauzen sharti tekshiruvi.',
        en: 'RC phase-shift, LC Colpitts, Wien bridge, and NE555 astable models verifying Barkhausen loop gain and startup/decay behavior.',
      },
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">{t.about.title}</h1>
        <p className="text-base text-slate-600 mt-2">{t.about.subtitle}</p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">{t.about.modelsHeading}</h2>
        <div className="space-y-3">
          {models.map((m, i) => (
            <div key={i} className="bg-white border border-slate-200 rounded-xl p-4">
              <h3 className="text-sm font-semibold text-slate-900">{m.title[lang]}</h3>
              <p className="text-sm text-slate-600 mt-1">{m.desc[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">{t.about.limitationsHeading}</h2>
        <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1.5">
          <li>
            {lang === 'uz'
              ? 'Bu to‘liq SPICE yadrosi emas, balki universitet darslari uchun shaffof, tez va SI birliklarda ishlaydigan analitik/vaqt-qadamli fizik simulyator.'
              : 'This is a transparent, university-level analytical and time-stepped simulator in SI units rather than a full SPICE matrix solver.'}
          </li>
          <li>
            {lang === 'uz'
              ? 'Parazit induktivliklar, yuqori chastotali sig‘imlar va transformator o‘ram yo‘qotishlari soddalashtirilgan.'
              : 'Parasitic inductances, high-frequency junction capacitances, ESR, and transformer winding losses are simplified.'}
          </li>
          <li>
            {lang === 'uz'
              ? 'Tashqi misol fayllari (Lab(3).html va ZIP) ushbu ishchi muhitda biriktirilmaganligi sababli ilova noldan original arxitekturada qurildi.'
              : 'The referenced external example files (Lab(3).html and ZIP) were not present in the workspace, so this application was built cleanly from scratch.'}
          </li>
        </ul>
      </section>

      <section className="flex items-start gap-3 p-5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
        <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-700" />
        <div>
          <h3 className="font-semibold mb-1">{t.about.safetyHeading}</h3>
          <p>{t.common.safetyText}</p>
        </div>
      </section>
    </div>
  );
};
