import { FormulaEntry, ProblemEntry } from '../types/lab';

export const FORMULA_LIBRARY: FormulaEntry[] = [
  {
    id: 'f-shockley',
    labId: 'diodes',
    title: { uz: 'Shockley diod tenglamasi', en: 'Shockley Diode Equation' },
    latex: 'I_D = I_s\\left(e^{\\frac{V_D}{n V_T}} - 1\\right)',
    description: { uz: 'Yarimo‘tkazgich diodning eksponensial VAX bog‘liqligi.', en: 'Exponential current-voltage relation of a PN junction.' },
    symbols: [
      { sym: 'I_s', meaning: { uz: 'To‘yinish toki', en: 'Saturation current' }, unit: 'A' },
      { sym: 'n', meaning: { uz: 'Ideallik koeffitsienti', en: 'Ideality factor' }, unit: '—' },
      { sym: 'V_T', meaning: { uz: 'Issiqlik kuchlanishi', en: 'Thermal voltage' }, unit: 'V' },
    ],
    keywords: ['diode', 'shockley', 'pn', 'diod', 'vax', 'iv'],
  },
  {
    id: 'f-vt',
    labId: 'diodes',
    title: { uz: 'Issiqlik kuchlanishi', en: 'Thermal Voltage' },
    latex: 'V_T = \\frac{k_B T}{q}',
    description: { uz: '25°C (298.15 K) da ≈ 25.69 mV.', en: 'Approximately 25.69 mV at 25°C (298.15 K).' },
    symbols: [
      { sym: 'k_B', meaning: { uz: 'Boltsman doimiysi', en: 'Boltzmann constant' }, unit: 'J/K' },
      { sym: 'T', meaning: { uz: 'Absolyut harorat', en: 'Absolute temperature' }, unit: 'K' },
      { sym: 'q', meaning: { uz: 'Elektron zaryadi', en: 'Elementary charge' }, unit: 'C' },
    ],
    keywords: ['thermal', 'temperature', 'harorat', 'vt', 'boltzmann'],
  },
  {
    id: 'f-diode-rd',
    labId: 'diodes',
    title: { uz: 'Diod dinamik qarshiligi', en: 'Diode Dynamic Resistance' },
    latex: 'r_d = \\frac{n V_T}{I_D}',
    description: { uz: 'Kichik AC signallar uchun PN-o‘tish qarshiligi.', en: 'Small-signal incremental resistance at operating current I_D.' },
    symbols: [{ sym: 'r_d', meaning: { uz: 'Dinamik qarshilik', en: 'Dynamic resistance' }, unit: 'Ω' }],
    keywords: ['dynamic', 'resistance', 'qarshilik', 'rd'],
  },
  {
    id: 'f-bjt-ic',
    labId: 'transistors',
    title: { uz: 'BJT kollektor toki (oqish bilan)', en: 'BJT Collector Current with Leakage' },
    latex: 'I_C = \\beta I_B + (\\beta + 1) I_{CBO}(T)',
    description: { uz: 'Oqish toki I_CBO har ~10°C da ikki baravar ortadi.', en: 'Leakage current I_CBO roughly doubles every 10°C.' },
    symbols: [
      { sym: 'β', meaning: { uz: 'Tok kuchaytirish koeffitsienti', en: 'Current gain' }, unit: '—' },
      { sym: 'I_{CBO}', meaning: { uz: 'Oqish toki', en: 'Reverse leakage current' }, unit: 'A' },
    ],
    keywords: ['bjt', 'transistor', 'tranzistor', 'ic', 'leakage', 'beta'],
  },
  {
    id: 'f-bjt-tj',
    labId: 'transistors',
    title: { uz: 'Kristal harorati va o‘z-o‘zini qizdirish', en: 'Junction Temperature (Self-Heating)' },
    latex: 'T_j = T_{amb} + P_D \\cdot R_{\\theta JA}',
    description: { uz: 'Issiqlik qochishi (thermal runaway) tahlili uchun asosiy formula.', en: 'Governs steady-state junction temperature rise.' },
    symbols: [
      { sym: 'P_D', meaning: { uz: 'Sochiluvchi quvvat', en: 'Dissipated power' }, unit: 'W' },
      { sym: 'R_{θJA}', meaning: { uz: 'Issiqlik qarshiligi', en: 'Thermal resistance' }, unit: 'K/W' },
    ],
    keywords: ['thermal', 'runaway', 'issiqlik', 'tj', 'power'],
  },
  {
    id: 'f-jfet',
    labId: 'transistors',
    title: { uz: 'JFET to‘yinish toki', en: 'JFET Shockley Transfer Equation' },
    latex: 'I_D = I_{DSS}\\left(1 - \\frac{V_{GS}}{V_P}\\right)^2',
    description: { uz: 'JFET o‘tish xarakteristikasi.', en: 'Quadratic gate-to-drain transfer model.' },
    symbols: [{ sym: 'I_{DSS}', meaning: { uz: 'V_GS=0 dagi dren toki', en: 'Zero-bias drain current' }, unit: 'A' }],
    keywords: ['jfet', 'fet', 'transfer', 'idss', 'pinch'],
  },
  {
    id: 'f-mosfet',
    labId: 'transistors',
    title: { uz: 'MOSFET to‘yinish toki', en: 'Enhancement MOSFET Saturation' },
    latex: 'I_D = \\frac{1}{2} k_n (V_{GS} - V_{th})^2',
    description: { uz: 'V_GS > V_th va V_DS ≥ V_GS − V_th shartida.', en: 'Valid when V_GS > V_th and V_DS ≥ V_GS − V_th.' },
    symbols: [{ sym: 'V_{th}', meaning: { uz: 'Chegara kuchlanishi', en: 'Threshold voltage' }, unit: 'V' }],
    keywords: ['mosfet', 'vth', 'fet', 'saturation'],
  },
  {
    id: 'f-rect-vdc-half',
    labId: 'rectifiers',
    title: { uz: 'Bir yarim davrli V_DC', en: 'Half-Wave Average Voltage' },
    latex: 'V_{DC} = \\frac{V_{pk,out}}{\\pi}',
    description: { uz: 'Filtr kondensatorisiz bir yarim davrli to‘g‘rilagich.', en: 'Unfiltered half-wave rectifier DC average.' },
    symbols: [{ sym: 'V_{pk,out}', meaning: { uz: 'Chiqish pik kuchlanishi', en: 'Peak output voltage' }, unit: 'V' }],
    keywords: ['rectifier', 'half-wave', 'vdc', 'togrilagich'],
  },
  {
    id: 'f-rect-vdc-full',
    labId: 'rectifiers',
    title: { uz: 'Ko‘prik / ikki yarim davrli V_DC', en: 'Full-Wave / Bridge Average Voltage' },
    latex: 'V_{DC} = \\frac{2 V_{pk,out}}{\\pi}',
    description: { uz: 'Filtrsiz ikki yarim davrli to‘g‘rilagich.', en: 'Unfiltered full-wave or bridge rectifier.' },
    symbols: [{ sym: 'V_{DC}', meaning: { uz: 'O‘rtacha kuchlanish', en: 'Average DC output' }, unit: 'V' }],
    keywords: ['bridge', 'full-wave', 'rectifier', 'koprik'],
  },
  {
    id: 'f-rect-ripple',
    labId: 'rectifiers',
    title: { uz: 'Filtrlangan pulsatsiya V_r(pp)', en: 'Capacitor-Filtered Ripple Voltage' },
    latex: 'V_{r(pp)} \\approx \\frac{V_{pk,out}}{k \\cdot f \\cdot R_L \\cdot C}',
    description: { uz: 'k=1 bir yarim davrli, k=2 ikki yarim davrli/ko‘prik.', en: 'k=1 half-wave, k=2 full-wave/bridge.' },
    symbols: [
      { sym: 'f', meaning: { uz: 'Tarmoq chastotasi', en: 'AC frequency' }, unit: 'Hz' },
      { sym: 'C', meaning: { uz: 'Filtr sig‘imi', en: 'Filter capacitance' }, unit: 'F' },
    ],
    keywords: ['ripple', 'pulsatsiya', 'filter', 'capacitor', 'filtr'],
  },
  {
    id: 'f-triac-vrms',
    labId: 'triac',
    title: { uz: 'TRIAC fazaviy boshqaruv V_RMS(α)', en: 'TRIAC Phase-Controlled RMS Voltage' },
    latex: 'V_{RMS}(\\alpha) = V_s\\sqrt{1 - \\frac{\\alpha}{\\pi} + \\frac{\\sin(2\\alpha)}{2\\pi}}',
    description: { uz: 'Aktiv yuklamada ochish burchagi α (radian) bo‘yicha chiqish RMS.', en: 'RMS load voltage as a function of firing angle α in radians.' },
    symbols: [{ sym: 'α', meaning: { uz: 'Ochish burchagi', en: 'Firing angle' }, unit: 'rad' }],
    keywords: ['triac', 'simistor', 'firing', 'alpha', 'phase', 'faza'],
  },
  {
    id: 'f-osc-wien',
    labId: 'oscillators',
    title: { uz: 'Vin ko‘prigi chastotasi', en: 'Wien Bridge Frequency' },
    latex: 'f_0 = \\frac{1}{2\\pi R C}',
    description: { uz: 'Tebranish sharti: A_v ≥ 3.', en: 'Requires loop gain A_v ≥ 3.' },
    symbols: [{ sym: 'f_0', meaning: { uz: 'Chastota', en: 'Frequency' }, unit: 'Hz' }],
    keywords: ['wien', 'vin', 'oscillator', 'generator'],
  },
  {
    id: 'f-osc-rc',
    labId: 'oscillators',
    title: { uz: 'RC fazaviy surilish generatori', en: 'RC Phase-Shift Frequency' },
    latex: 'f_0 = \\frac{1}{2\\pi R C \\sqrt{6}}',
    description: { uz: 'Uch zanjirli RC filtr bilan (A_v ≥ 29).', en: 'Three-stage RC network requiring A_v ≥ 29.' },
    symbols: [{ sym: 'R', meaning: { uz: 'Qarshilik', en: 'Resistance' }, unit: 'Ω' }],
    keywords: ['rc', 'phase-shift', 'oscillator', 'generator'],
  },
  {
    id: 'f-osc-lc',
    labId: 'oscillators',
    title: { uz: 'LC rezonans chastotasi (Tomson)', en: 'LC Resonant Frequency' },
    latex: 'f_0 = \\frac{1}{2\\pi\\sqrt{L C_{eq}}}',
    description: { uz: 'Colpitts/Hartley generatorlari uchun.', en: 'For Colpitts and Hartley tank oscillators.' },
    symbols: [{ sym: 'L', meaning: { uz: 'Induktivlik', en: 'Inductance' }, unit: 'H' }],
    keywords: ['lc', 'colpitts', 'resonance', 'inductor', 'tomson'],
  },
  {
    id: 'f-osc-555',
    labId: 'oscillators',
    title: { uz: '555 Taymer (Astable) chastotasi', en: '555 Timer Astable Frequency' },
    latex: 'f_0 = \\frac{1.44}{(R_1 + 2R_2)C}, \\quad D = \\frac{R_1+R_2}{R_1+2R_2}',
    description: { uz: 'To‘g‘ri burchakli impuls generatori.', en: 'Square-wave relaxation oscillator formula.' },
    symbols: [{ sym: 'D', meaning: { uz: 'To‘ldirish koeffitsienti', en: 'Duty cycle' }, unit: '%' }],
    keywords: ['555', 'ne555', 'timer', 'astable', 'duty'],
  },
];

export const PROBLEMS_LIBRARY: ProblemEntry[] = [
  {
    id: 'p-led-r',
    labId: 'diodes',
    level: 'basic',
    title: { uz: 'LED uchun cheklovchi qarshilik', en: 'LED Current-Limiting Resistor' },
    statement: {
      uz: 'DC manba V_s, LED to‘g‘ri kuchlanishi V_F va kerakli tok I_D berilgan. Cheklovchi qarshilik R va quvvatni toping.',
      en: 'Given supply V_s, LED forward drop V_F, and target current I_D, find the required series resistor R and power rating.',
    },
    inputs: [
      { key: 'vs', label: { uz: 'Manba V_s', en: 'Supply V_s' }, unit: 'V', defaultValue: 9, min: 3, max: 24, step: 0.5 },
      { key: 'vf', label: { uz: 'LED kuchlanishi V_F', en: 'LED drop V_F' }, unit: 'V', defaultValue: 2.0, min: 1.2, max: 3.6, step: 0.1 },
      { key: 'idMa', label: { uz: 'Tok I_D', en: 'Current I_D' }, unit: 'mA', defaultValue: 15, min: 1, max: 30, step: 1 },
    ],
    solve: (v, lang) => {
      const vr = Math.max(0.01, v.vs - v.vf);
      const iA = Math.max(0.001, v.idMa / 1000);
      const r = vr / iA;
      const pMw = vr * iA * 1000;
      return {
        steps: [
          { title: lang === 'uz' ? 'Qarshilikdagi kuchlanish tushishi' : 'Resistor voltage drop', latex: `V_R = V_s - V_F = ${v.vs.toFixed(1)} - ${v.vf.toFixed(1)} = ${vr.toFixed(2)}\\,\\text{V}`, note: 'KVL' },
          { title: lang === 'uz' ? 'Om qonuni bo‘yicha qarshilik' : 'Apply Ohm’s law', latex: `R = \\frac{V_R}{I_D} = \\frac{${vr.toFixed(2)}}{${iA.toFixed(3)}} = ${r.toFixed(1)}\\,\\Omega`, note: `P_R = ${pMw.toFixed(1)} mW` },
        ],
        finalLabel: lang === 'uz' ? 'Kerakli qarshilik R' : 'Required resistor R',
        finalValue: r.toFixed(1),
        unit: 'Ω',
      };
    },
  },
  {
    id: 'p-bjt-temp',
    labId: 'transistors',
    level: 'intermediate',
    title: { uz: 'BJT kristal harorati va V_BE siljishi', en: 'BJT Junction Temperature & V_BE Drift' },
    statement: {
      uz: 'Atrof-muhit harorati T_amb, sochiluvchi quvvat P_D va issiqlik qarshiligi R_θJA berilgan. T_j va yangi V_BE(T_j) ni hisoblang.',
      en: 'Given ambient temperature T_amb, power dissipation P_D, and R_θJA, compute junction temperature T_j and shifted V_BE.',
    },
    inputs: [
      { key: 'tamb', label: { uz: 'Atrof harorati T_amb', en: 'Ambient T_amb' }, unit: '°C', defaultValue: 35, min: 0, max: 100, step: 1 },
      { key: 'pdMw', label: { uz: 'Quvvat P_D', en: 'Power P_D' }, unit: 'mW', defaultValue: 350, min: 10, max: 2000, step: 10 },
      { key: 'rth', label: { uz: 'Issiqlik qarshiligi R_θJA', en: 'Thermal R_θJA' }, unit: 'K/W', defaultValue: 120, min: 20, max: 250, step: 5 },
    ],
    solve: (v, lang) => {
      const pdW = v.pdMw / 1000;
      const tj = v.tamb + pdW * v.rth;
      const vbe = 0.7 - 0.002 * (tj - 25);
      return {
        steps: [
          { title: lang === 'uz' ? 'Kristal harorati T_j' : 'Junction temperature T_j', latex: `T_j = ${v.tamb} + ${pdW.toFixed(3)} \\cdot ${v.rth} = ${tj.toFixed(1)}^{\\circ}\\text{C}`, note: `ΔT = ${(pdW * v.rth).toFixed(1)}°C` },
          { title: lang === 'uz' ? 'V_BE siljishi (−2 mV/°C)' : 'V_BE thermal shift (−2 mV/°C)', latex: `V_{BE}(T_j) = 0.7 - 0.002(${tj.toFixed(1)} - 25) = ${vbe.toFixed(3)}\\,\\text{V}`, note: tj > 135 ? (lang === 'uz' ? 'Xavf: T_j juda yuqori!' : 'Warning: excessive T_j!') : 'OK' },
        ],
        finalLabel: lang === 'uz' ? 'Yangi V_BE(T_j)' : 'Shifted V_BE(T_j)',
        finalValue: `${vbe.toFixed(3)} (T_j=${tj.toFixed(1)}°C)`,
        unit: 'V',
      };
    },
  },
  {
    id: 'p-rect-cap',
    labId: 'rectifiers',
    level: 'intermediate',
    title: { uz: 'Ko‘prik to‘g‘rilagich filtr kondensatori', en: 'Bridge Rectifier Filter Capacitor Sizing' },
    statement: {
      uz: 'Ikki yarim davrli ko‘prik to‘g‘rilagich uchun ruxsat etilgan V_r(pp) pulsatsiyaga ko‘ra kerakli kondensator C ni toping.',
      en: 'Calculate the required filter capacitance C for a bridge rectifier given a maximum ripple voltage V_r(pp).',
    },
    inputs: [
      { key: 'vrms', label: { uz: 'Kirish V_RMS', en: 'Input V_RMS' }, unit: 'V', defaultValue: 12, min: 3, max: 24, step: 0.5 },
      { key: 'rl', label: { uz: 'Yuklama R_L', en: 'Load R_L' }, unit: 'Ω', defaultValue: 220, min: 50, max: 5000, step: 10 },
      { key: 'vrpp', label: { uz: 'Ruxsat etilgan V_r(pp)', en: 'Max ripple V_r(pp)' }, unit: 'V', defaultValue: 1.0, min: 0.2, max: 5, step: 0.1 },
    ],
    solve: (v, lang) => {
      const vpk = Math.max(0.5, v.vrms * Math.SQRT2 - 1.4);
      const cF = vpk / (2 * 50 * v.rl * v.vrpp);
      const cUf = cF * 1e6;
      return {
        steps: [
          { title: lang === 'uz' ? 'Chiqish pik kuchlanishi' : 'Peak rectified output', latex: `V_{pk,out} = ${v.vrms}\\sqrt{2} - 1.4 = ${vpk.toFixed(2)}\\,\\text{V}`, note: '2×0.7 V drop' },
          { title: lang === 'uz' ? 'Filtr sig‘imi (f = 50 Hz, k = 2)' : 'Solve C (f = 50 Hz, k = 2)', latex: `C = \\frac{V_{pk,out}}{2 f R_L V_{r(pp)}} = \\frac{${vpk.toFixed(2)}}{100 \\cdot ${v.rl} \\cdot ${v.vrpp.toFixed(1)}} = ${cUf.toFixed(0)}\\,\\mu\\text{F}`, note: 'SI → µF' },
        ],
        finalLabel: lang === 'uz' ? 'Minimal kondensator C' : 'Minimum capacitance C',
        finalValue: cUf.toFixed(0),
        unit: 'µF',
      };
    },
  },
  {
    id: 'p-triac-rms',
    labId: 'triac',
    level: 'advanced',
    title: { uz: 'TRIAC yuklama V_RMS va quvvat', en: 'TRIAC Phase-Controlled RMS & Power' },
    statement: {
      uz: 'Izolyatsiyalangan AC manba V_s, ochish burchagi α va yuklama R_L berilgan. Yuklama RMS kuchlanishi va quvvatini hisoblang.',
      en: 'Compute phase-controlled RMS voltage and active load power for firing angle α.',
    },
    inputs: [
      { key: 'vs', label: { uz: 'AC manba V_RMS', en: 'AC supply V_RMS' }, unit: 'V', defaultValue: 18, min: 6, max: 24, step: 1 },
      { key: 'alpha', label: { uz: 'Ochish burchagi α', en: 'Firing angle α' }, unit: '°', defaultValue: 75, min: 0, max: 175, step: 5 },
      { key: 'rl', label: { uz: 'Yuklama R_L', en: 'Load R_L' }, unit: 'Ω', defaultValue: 50, min: 10, max: 500, step: 5 },
    ],
    solve: (v, lang) => {
      const ar = (v.alpha * Math.PI) / 180;
      const k = Math.sqrt(Math.max(0, 1 - ar / Math.PI + Math.sin(2 * ar) / (2 * Math.PI)));
      const vrms = v.vs * k;
      const p = (vrms * vrms) / v.rl;
      return {
        steps: [
          { title: lang === 'uz' ? 'Burchakni radianga o‘tkazish' : 'Convert α to radians', latex: `\\alpha = ${v.alpha}^{\\circ} = ${ar.toFixed(3)}\\,\\text{rad}`, note: `θ_c = ${180 - v.alpha}°` },
          { title: lang === 'uz' ? 'RMS integral formulasi' : 'RMS integral formula', latex: `V_{RMS} = ${v.vs}\\sqrt{1 - \\frac{${ar.toFixed(3)}}{\\pi} + \\frac{\\sin(${(2 * ar).toFixed(2)})}{2\\pi}} = ${vrms.toFixed(2)}\\,\\text{V}`, note: `P = ${p.toFixed(2)} W` },
        ],
        finalLabel: lang === 'uz' ? 'Yuklama kuchlanishi V_RMS' : 'Load RMS voltage',
        finalValue: `${vrms.toFixed(2)} (P=${p.toFixed(2)} W)`,
        unit: 'V',
      };
    },
  },
  {
    id: 'p-osc-555',
    labId: 'oscillators',
    level: 'basic',
    title: { uz: 'NE555 astable chastotasi va D', en: 'NE555 Astable Frequency & Duty Cycle' },
    statement: {
      uz: 'R_1, R_2 va C berilgan holda 555 taymer tebranish chastotasi f_0 va to‘ldirish koeffitsienti D ni toping.',
      en: 'Given R_1, R_2, and C, calculate NE555 astable oscillation frequency and duty cycle D.',
    },
    inputs: [
      { key: 'r1k', label: { uz: 'R_1', en: 'R_1' }, unit: 'kΩ', defaultValue: 10, min: 1, max: 100, step: 1 },
      { key: 'r2k', label: { uz: 'R_2', en: 'R_2' }, unit: 'kΩ', defaultValue: 22, min: 1, max: 100, step: 1 },
      { key: 'cnf', label: { uz: 'C', en: 'C' }, unit: 'nF', defaultValue: 10, min: 1, max: 1000, step: 1 },
    ],
    solve: (v, lang) => {
      const r1 = v.r1k * 1000;
      const r2 = v.r2k * 1000;
      const c = v.cnf * 1e-9;
      const f = 1.44 / ((r1 + 2 * r2) * c);
      const d = ((r1 + r2) / (r1 + 2 * r2)) * 100;
      return {
        steps: [
          { title: lang === 'uz' ? 'Chastota formulasi' : 'Frequency formula', latex: `f_0 = \\frac{1.44}{(${v.r1k} + 2\\cdot${v.r2k})\\times 10^3 \\cdot ${v.cnf}\\times 10^{-9}} = ${(f / 1000).toFixed(3)}\\,\\text{kHz}`, note: `T = ${(1000 / f).toFixed(3)} ms` },
          { title: lang === 'uz' ? 'To‘ldirish koeffitsienti' : 'Duty cycle', latex: `D = \\frac{${v.r1k}+${v.r2k}}{${v.r1k}+2\\cdot${v.r2k}} = ${d.toFixed(1)}\\%`, note: 'D > 50%' },
        ],
        finalLabel: lang === 'uz' ? 'Chastota f_0' : 'Frequency f_0',
        finalValue: `${(f / 1000).toFixed(3)} (D=${d.toFixed(1)}%)`,
        unit: 'kHz',
      };
    },
  },
];
