import {
  ComponentPart3D,
  LabId,
  LabParameters,
  LocalizedText,
  QuizQuestion,
  WireConnection,
} from '../types/lab';

export interface LabDefinition {
  id: LabId;
  number: string;
  shortTitle: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  objectives: LocalizedText[];
  prerequisites: LocalizedText[];
  terminology: { term: LocalizedText; def: LocalizedText }[];
  theorySections: { heading: LocalizedText; body: LocalizedText }[];
  equations: { label: LocalizedText; latex: string; note: LocalizedText }[];
  symbols: { sym: string; desc: LocalizedText; unit: string }[];
  limitations: LocalizedText[];
  equipment: LocalizedText[];
  procedure: { step: LocalizedText; action: LocalizedText; observe: LocalizedText; why: LocalizedText }[];
  workedExample: { title: LocalizedText; latex: string; explanation: LocalizedText };
  errorAnalysis: LocalizedText[];
  quizzes: QuizQuestion[];
  defaultParts: (params: LabParameters) => ComponentPart3D[];
  defaultWires: () => WireConnection[];
}

export const LAB_ORDER: LabId[] = ['diodes', 'transistors', 'rectifiers', 'triac', 'oscillators'];

export const LABS_CONTENT: Record<LabId, LabDefinition> = {
  // =========================================================================
  // LAB 1: SEMICONDUCTOR DIODES
  // =========================================================================
  diodes: {
    id: 'diodes',
    number: '01',
    shortTitle: { uz: 'Diodlar', en: 'Diodes' },
    title: { uz: 'Yarimo‘tkazgich diodlar va VAX', en: 'Semiconductor Diodes & I–V Characteristics' },
    summary: {
      uz: 'PN-o‘tish, to‘g‘ri/teskari ulash, Shockley tenglamasi hamda to‘g‘rilagich, Zener, Shottki, LED va fotodiod tahlili.',
      en: 'PN-junction physics, forward/reverse bias, Shockley equation, rectifier, Zener, Schottky, LED, and photodiode behavior.',
    },
    objectives: [
      { uz: 'PN-o‘tish tuzilishi va to‘g‘ri/teskari ulash mexanizmini tushunish.', en: 'Explain PN-junction formation and forward/reverse bias behavior.' },
      { uz: 'Shockley modeli asosida volt-amper xarakteristikasini (VAX) o‘lchash va solishtirish.', en: 'Measure and compare I–V curves using the Shockley diode equation.' },
      { uz: 'To‘g‘rilagich, Zener, Shottki, LED va fotodiod farqlarini tajribada ko‘rish.', en: 'Compare rectifier, Zener, Schottky, LED, and photodiode characteristics.' },
    ],
    prerequisites: [
      { uz: 'Om qonuni va Kirxgofning kuchlanish qonuni (KVL).', en: 'Ohm’s law and Kirchhoff’s Voltage Law (KVL).' },
      { uz: 'Kremniy yarimo‘tkazgichlarida p- va n-turi zaryad tashuvchilar.', en: 'Basic p-type and n-type charge carriers in silicon.' },
    ],
    terminology: [
      { term: { uz: 'Kambag‘allashgan soha', en: 'Depletion region' }, def: { uz: 'PN-o‘tishda erkin zaryad tashuvchilari kam bo‘lgan potensial to‘siq zonasi.', en: 'Charge-carrier-depleted barrier zone at the PN junction.' } },
      { term: { uz: 'Issiqlik kuchlanishi (V_T)', en: 'Thermal voltage (V_T)' }, def: { uz: 'kT/q nisbati; 25°C da taxminan 25.7 mV ga teng.', en: 'Ratio kT/q, approximately 25.7 mV at 25°C.' } },
      { term: { uz: 'Zener kuchlanishi (V_Z)', en: 'Zener voltage (V_Z)' }, def: { uz: 'Teskari ulanishda barqaror teshiqlanish yuz beradigan kuchlanish.', en: 'Controlled reverse breakdown voltage used for regulation.' } },
    ],
    theorySections: [
      {
        heading: { uz: 'PN-o‘tish va qutblanish', en: 'PN-Junction and Biasing' },
        body: {
          uz: 'Diod p- va n-turdagi yarimo‘tkazgichlarni tutashtirish natijasida hosil bo‘ladi. To‘g‘ri ulanganda (Anod musbat) tashqi maydon potensial to‘siqni kamaytiradi va kuchlanish kremniy uchun ≈0.65–0.7 V dan oshganda tok eksponensial ortadi. Teskari ulanganda to‘siq kengayadi va faqat juda kichik oqish toki o‘tadi.',
          en: 'A diode joins p-type and n-type semiconductors. Under forward bias (positive anode), the applied field lowers the barrier and current rises exponentially near ~0.7 V for silicon. Under reverse bias, the depletion region widens and only tiny saturation leakage current flows.',
        },
      },
      {
        heading: { uz: 'Diod turlari', en: 'Diode Variants' },
        body: {
          uz: 'Shottki diodi metall-yarimo‘tkazgich o‘tishiga ega bo‘lib, past kuchlanish tushishini (≈0.3 V) beradi. Zener diodi teskari tarmoqda kuchlanishni barqarorlashtiradi. LED elektr energiyasini yorug‘likka aylantiradi (V_F ≈ 1.8–3.2 V), fotodiod esa yorug‘likka proporsional teskari fototok hosil qiladi.',
          en: 'Schottky diodes use a metal-semiconductor junction for a low ~0.3 V drop. Zener diodes regulate voltage in reverse breakdown. LEDs emit photons proportional to forward current (V_F ≈ 1.8–3.2 V), whereas photodiodes generate reverse photocurrent proportional to illuminance.',
        },
      },
    ],
    equations: [
      {
        label: { uz: 'Shockley diod tenglamasi', en: 'Shockley Diode Equation' },
        latex: 'I_D = I_s \\left(e^{\\frac{V_D}{n V_T}} - 1\\right)',
        note: { uz: 'Diod tokining kuchlanish va haroratga bog‘liqligi.', en: 'Current as a function of junction voltage and temperature.' },
      },
      {
        label: { uz: 'Issiqlik kuchlanishi', en: 'Thermal Voltage' },
        latex: 'V_T = \\frac{k_B T}{q}',
        note: { uz: 'T — Kelvin haroratida.', en: 'T in Kelvin.' },
      },
      {
        label: { uz: 'Yuklama chizig‘i', en: 'Series Load Line' },
        latex: 'I_D = \\frac{V_s - V_D}{R}',
        note: { uz: 'VAX egri chizig‘i bilan kesishish Q ish nuqtasini beradi.', en: 'Intersection with I–V curve defines the Q-point.' },
      },
    ],
    symbols: [
      { sym: 'I_s', desc: { uz: 'Teskari to‘yinish toki', en: 'Reverse saturation current' }, unit: 'A' },
      { sym: 'n', desc: { uz: 'Ideallik koeffitsienti (1–2)', en: 'Ideality factor (1–2)' }, unit: '—' },
      { sym: 'V_T', desc: { uz: 'Issiqlik kuchlanishi', en: 'Thermal voltage' }, unit: 'V' },
      { sym: 'R', desc: { uz: 'Ketma-ket cheklovchi qarshilik', en: 'Series limiting resistor' }, unit: 'Ω' },
    ],
    limitations: [
      { uz: 'Model parazit induktivlik va o‘tish sig‘imini (yuqori chastota) hisobga olmaydi.', en: 'Parasitic inductance and junction capacitance (high-frequency recovery) are omitted.' },
      { uz: 'Issiqlik buzilishidan himoya qilish uchun tok matematik ravishda chegaralanadi.', en: 'Current is numerically clamped to protect solver stability.' },
    ],
    equipment: [
      { uz: 'DC kuchlanish manbai (±10 V)', en: 'DC Power Supply (±10 V)' },
      { uz: 'Raqamli multimetr (DMM) va ossillograf', en: 'Digital Multimeter & Oscilloscope' },
      { uz: 'Diodlar to‘plami (1N4007, 1N4733, 1N5819, LED, fotodiod)', en: 'Diode kit (1N4007, Zener, Schottky, LED, photodiode)' },
      { uz: 'Cheklovchi qarshilik va 830 nuqtali maket plata', en: 'Series resistor and 830-point breadboard' },
    ],
    procedure: [
      {
        step: { uz: 'Diod turini tanlang (1N4007 to‘g‘rilagich) va manba kuchlanishini 0.5 V dan 8 V gacha oshiring.', en: 'Select rectifier diode (1N4007) and sweep source voltage from 0.5 V to 8 V.' },
        action: { uz: 'Diod kuchlanishi slayderini o‘zgartiring.', en: 'Adjust the supply voltage slider.' },
        observe: { uz: '0.7 V dan keyin tok tez o‘sishini va Q nuqta siljishini kuzating.', en: 'Watch I_D rise sharply above ~0.7 V and Q-point move up the curve.' },
        why: { uz: 'PN-o‘tish eksponensial VAX ga ega.', en: 'Exponential Shockley behavior dominates above the barrier knee.' },
      },
      {
        step: { uz: 'Shottki va LED diodlarga o‘ting.', en: 'Switch to Schottky and LED variants.' },
        action: { uz: 'Diod turi tugmasini almashtiring.', en: 'Switch diode variant selector.' },
        observe: { uz: 'V_F Shottkida ≈0.3 V, LED da ≈2.0 V va LED 3D stolda yonishini ko‘ring.', en: 'Observe ~0.3 V for Schottky, ~2.0 V for LED, and LED glowing in 3D.' },
        why: { uz: 'Turli taqiqlangan zona kengligi har xil to‘g‘ri kuchlanish talab qiladi.', en: 'Different barrier/bandgap energies yield distinct forward drops.' },
      },
      {
        step: { uz: 'Zener diodini tanlab, teskari ulash (Reversed) tugmasini bosing.', en: 'Select Zener diode and toggle reverse bias.' },
        action: { uz: 'Teskari ulash bayrog‘ini yoqing va V_s ni oshiring.', en: 'Enable reverse bias and raise supply voltage.' },
        observe: { uz: 'V_D ≈ −V_Z (5.1 V) atrofida barqarorlashishini tekshiring.', en: 'Verify V_D clamps near −V_Z (5.1 V).' },
        why: { uz: 'Zener diod kuchlanish stabilizatori sifatida ishlaydi.', en: 'Reverse breakdown maintains nearly constant terminal voltage.' },
      },
      {
        step: { uz: 'Natijani o‘lchovlar jadvaliga yozing.', en: 'Record at least two readings into the measurements table.' },
        action: { uz: '“O‘lchovni yozish” tugmasini bosing.', en: 'Click Record Reading.' },
        observe: { uz: 'Nazariy (ideal 0.7 V) va Shockley simulyatsiyasi orasidagi kichik xatolikni ko‘ring.', en: 'Compare piecewise theoretical model vs Shockley simulation error.' },
        why: { uz: 'Soddalashtirilgan model dinamik qarshilikni hisobga olmaydi.', en: 'Piecewise approximation ignores exponential curvature and series resistance R_s.' },
      },
    ],
    workedExample: {
      title: { uz: 'Cheklovchi qarshilik orqali LED tokini hisoblash', en: 'LED Current Through a Limiting Resistor' },
      latex: 'I_D = \\frac{V_s - V_F}{R} = \\frac{5.0\\,\\text{V} - 2.0\\,\\text{V}}{330\\,\\Omega} \\approx 9.09\\,\\text{mA}',
      explanation: { uz: 'Ushbu qiymat standart 20 mA lik LED uchun xavfsiz ish nuqtasini ta’minlaydi.', en: 'This provides a safe operating current well under the 20 mA LED limit.' },
    },
    errorAnalysis: [
      { uz: 'Ideal 0.7 V modeli haqiqiy R_s va harorat siljishini e’tiborsiz qoldiradi.', en: 'Constant 0.7 V drop ignores R_s and temperature coefficient (~−2 mV/°C).' },
      { uz: 'O‘lchov shuplari teskari ulansa, kuchlanish belgisi invers ko‘rsatiladi.', en: 'Reversed test probes invert displayed polarity.' },
    ],
    quizzes: [
      {
        id: 'd1',
        type: 'prelab',
        question: { uz: 'Kremniy diodning 25°C dagi odatiy to‘g‘ri kuchlanish tushishi qancha?', en: 'What is the typical forward drop of a silicon rectifier diode at 25°C?' },
        options: [{ uz: '0.2 V', en: '0.2 V' }, { uz: '0.7 V', en: '0.7 V' }, { uz: '3.3 V', en: '3.3 V' }, { uz: '5.1 V', en: '5.1 V' }],
        correctIndex: 1,
        explanation: { uz: 'Kremniy PN-o‘tishi uchun taxminan 0.65–0.7 V.', en: 'Silicon PN junctions conduct strongly around 0.65–0.7 V.' },
      },
      {
        id: 'd2',
        type: 'quiz',
        question: { uz: 'Qaysi diod teskari ulanishda kuchlanishni barqarorlashtirish uchun ishlatiladi?', en: 'Which diode is designed to regulate voltage in reverse breakdown?' },
        options: [{ uz: 'Shottki', en: 'Schottky' }, { uz: 'Zener (Stabilitron)', en: 'Zener' }, { uz: 'LED', en: 'LED' }, { uz: '1N4007', en: '1N4007' }],
        correctIndex: 1,
        explanation: { uz: 'Zener diodi aniq V_Z kuchlanishida teskari tarmoqda barqaror ishlaydi.', en: 'Zener diodes operate safely at a calibrated reverse breakdown voltage V_Z.' },
      },
    ],
    defaultParts: (params) => [
      {
        id: 'R1',
        type: 'resistor',
        label: 'R1',
        valueLabel: `${params.diodeResistance} Ω`,
        position: [-1.1, 0, -0.35],
        rotationY: 0,
        terminals: [
          { id: '1', name: '1', offset: [-0.55, 0.08, 0] },
          { id: '2', name: '2', offset: [0.55, 0.08, 0] },
        ],
        specs: { uz: 'Cheklovchi qarshilik, 0.25 W', en: 'Current-limiting resistor, 0.25 W' },
        isDefault: true,
      },
      {
        id: 'D1',
        type: params.diodeVariant === 'rectifier' ? 'diode' : params.diodeVariant,
        label: 'D1',
        valueLabel: params.diodeVariant === 'zener' ? `Zener ${params.diodeZenerVz}V` : params.diodeVariant.toUpperCase(),
        position: [0.85, 0, -0.35],
        rotationY: params.diodeReversed ? Math.PI : 0,
        terminals: [
          { id: 'A', name: 'Anode (+)', offset: [-0.5, 0.08, 0] },
          { id: 'K', name: 'Cathode (−)', offset: [0.5, 0.08, 0] },
        ],
        specs: { uz: 'Sinov ostidagi yarimo‘tkazgich diod', en: 'Device under test (DUT)' },
        isDefault: true,
      },
    ],
    defaultWires: () => [
      { id: 'w1', fromCompId: 'R1', fromTerminal: '2', toCompId: 'D1', toTerminal: 'A', color: '#dc2626', label: 'Node A (V_D)', requiredForCircuit: true },
      { id: 'w2', fromCompId: 'R1', fromTerminal: '1', toCompId: 'D1', toTerminal: 'K', color: '#0f172a', label: 'Supply Loop', requiredForCircuit: true },
    ],
  },

  // =========================================================================
  // LAB 2: BJT & FET TRANSISTORS (WITH THERMAL DRIFT & RUNAWAY)
  // =========================================================================
  transistors: {
    id: 'transistors',
    number: '02',
    shortTitle: { uz: 'Tranzistorlar', en: 'Transistors' },
    title: { uz: 'BJT va FET tranzistorlar — Harorat siljishi', en: 'BJT & FET Transistors — Thermal Drift' },
    summary: {
      uz: 'NPN/PNP, JFET/MOSFET tuzilishi, ish rejimlari, statik xarakteristikalar va BJT da issiqlik qochishi (thermal runaway) tahlili.',
      en: 'NPN/PNP, JFET/MOSFET operating regions, static curves, and dedicated BJT temperature drift, self-heating & thermal runaway experiment.',
    },
    objectives: [
      { uz: 'BJT kesish, aktiv va to‘yinish rejimlarini aniqlash.', en: 'Identify BJT cutoff, active, and saturation regions.' },
      { uz: 'Haroratning V_BE, β, I_CBO va I_C parametrlariga ta’sirini tajribada tahlil qilish.', en: 'Measure how temperature alters V_BE, β, I_CBO, and collector current I_C.' },
      { uz: 'JFET va n-MOSFET o‘tish va chiqish xarakteristikalarini solishtirish.', en: 'Compare JFET and enhancement n-MOSFET transfer and output curves.' },
    ],
    prerequisites: [
      { uz: 'PN-o‘tish va Diod laboratoriyasi bilimlari.', en: 'PN-junction basics from Lab 01.' },
      { uz: 'Asosiy termal qarshilik va quvvat sochilishi tushunchasi (P = V·I).', en: 'Power dissipation (P = V·I) and basic thermal resistance.' },
    ],
    terminology: [
      { term: { uz: 'Ish nuqtasi (Q-point)', en: 'Q-Point (Quiescent)' }, def: { uz: 'Kirish signali bo‘lmaganda tranzistorning DC tok va kuchlanish holati.', en: 'Steady-state DC operating point with zero AC input.' } },
      { term: { uz: 'Issiqlik qochishi', en: 'Thermal runaway' }, def: { uz: 'T oshishi → I_C oshishi → quvvat P_D oshishi → T yana oshishi musbat teskari aloqasi.', en: 'Positive feedback loop where rising T increases I_C and P_D until failure.' } },
      { term: { uz: 'O‘tkazuvchanlik (g_m)', en: 'Transconductance (g_m)' }, def: { uz: 'FET da chiqish toki o‘zgarishining V_GS o‘zgarishiga nisbati.', en: 'Slope ∂I_D/∂V_GS governing small-signal gain.' } },
    ],
    theorySections: [
      {
        heading: { uz: 'BJT da harorat ta’siri va o‘z-o‘zini qizdirish', en: 'BJT Temperature Dependence & Self-Heating' },
        body: {
          uz: 'Harorat 1°C ga oshganda kremniy BJT da V_BE taxminan −2 mV ga kamayadi, oqish toki I_CBO har ~10°C da ikki baravar ortadi va tok kuchaytirish koeffitsienti β o‘sadi. Natijada I_C siljiydi (bias drift) va kristal harorati T_j = T_amb + P_D·R_θJA formulasi bo‘yicha ko‘tariladi.',
          en: 'As temperature rises, V_BE drops by about −2 mV/°C, leakage I_CBO roughly doubles every 10°C, and β rises. This drives bias drift and raises junction temperature via T_j = T_amb + P_D·R_θJA, potentially triggering thermal runaway without emitter degeneration or heatsinking.',
        },
      },
      {
        heading: { uz: 'FET maydon tranzistorlari', en: 'FET Operating Principle' },
        body: {
          uz: 'JFET va MOSFET zatvor kuchlanishi (V_GS) yordamida kanal o‘tkazuvchanligini boshqaradi. Zatvor toki deyarli nolga teng bo‘lgani sababli kirish qarshiligi juda katta (MΩ–GΩ).',
          en: 'JFET and MOSFET devices regulate drain current via gate-source electric field V_GS rather than base current, providing ultra-high input impedance.',
        },
      },
    ],
    equations: [
      {
        label: { uz: 'BJT kollektor toki va oqish', en: 'BJT Collector Current with Leakage' },
        latex: 'I_C = \\beta(T)\\,I_B + (\\beta(T)+1)\\,I_{CBO}(T)',
        note: { uz: 'Haroratga bog‘liq oqish tashkil etuvchisi.', en: 'Includes temperature-sensitive leakage term.' },
      },
      {
        label: { uz: 'O‘z-o‘zini qizdirish modeli', en: 'Thermal Self-Heating Equation' },
        latex: 'T_j = T_{amb} + P_D \\cdot R_{\\theta JA}, \\quad V_{BE}(T) \\approx 0.7 - 0.002(T_j - 25)',
        note: { uz: 'Iterativ ravishda muvozanat nuqtasigacha yechiladi.', en: 'Solved iteratively for steady junction temperature.' },
      },
      {
        label: { uz: 'JFET / MOSFET to‘yinish toki', en: 'FET Saturation Current' },
        latex: 'I_D = I_{DSS}\\left(1 - \\frac{V_{GS}}{V_P}\\right)^2 \\quad \\text{(JFET)}, \\qquad I_D = \\frac{k_n}{2}(V_{GS} - V_{th})^2 \\quad \\text{(MOSFET)}',
        note: { uz: 'Kanal uzunligi modulyatsiyasi (1 + λV_DS) bilan to‘ldiriladi.', en: 'Multiplied by (1 + λV_DS) in simulation.' },
      },
    ],
    symbols: [
      { sym: 'β(T)', desc: { uz: 'Haroratga bog‘liq kuchaytirish koeffitsienti', en: 'Current gain vs temperature' }, unit: '—' },
      { sym: 'R_{θJA}', desc: { uz: 'Kristal-muhit issiqlik qarshiligi', en: 'Junction-to-ambient thermal resistance' }, unit: 'K/W' },
      { sym: 'I_{CBO}', desc: { uz: 'Kollektor-baza teskari oqish toki', en: 'Collector-base leakage current' }, unit: 'µA' },
      { sym: 'V_{th}, V_P', desc: { uz: 'Chegara va berkitish kuchlanishi', en: 'Threshold / pinch-off voltage' }, unit: 'V' },
    ],
    limitations: [
      { uz: 'BJT issiqlik modeli statsionar R_θJA bilan ishlaydi; o‘tkinchi issiqlik sig‘imi (C_th) hisobga olinmagan.', en: 'Uses steady-state thermal resistance R_θJA without transient thermal capacitance C_th.' },
      { uz: 'JFET/MOSFET da ikkinchi tartibli subthreshold oqish soddalashtirilgan.', en: 'Subthreshold leakage and velocity saturation in short-channel MOSFETs are omitted.' },
    ],
    equipment: [
      { uz: 'NPN/PNP (2N2222 / BC547), JFET (2N5457), MOSFET (IRFZ44N)', en: 'BJT (NPN/PNP), JFET, and n-MOSFET samples' },
      { uz: 'Ikki kanalli DC manba (V_BB, V_CC)', en: 'Dual DC supply (V_BB, V_CC)' },
      { uz: 'Termokamera / harorat boshqaruvi va ossillograf', en: 'Temperature chamber control & oscilloscope' },
    ],
    procedure: [
      {
        step: { uz: 'NPN rejimida atrof-muhit haroratini 25°C dan 100°C gacha oshiring.', en: 'In NPN mode, raise ambient temperature from 25°C to 100°C.' },
        action: { uz: 'Harorat slayderini suring.', en: 'Drag the T_amb slider upward.' },
        observe: { uz: 'I_C ortishi, V_BE pasayishi va 3D korpus qizishini kuzating.', en: 'Observe I_C climbing, V_BE falling, and the 3D package warming.' },
        why: { uz: 'V_BE ning manfiy harorat koeffitsienti va I_CBO eksponensial o‘sishi sababli.', en: 'Negative V_BE tempco and doubling I_CBO raise I_C.' },
      },
      {
        step: { uz: 'Issiqlik qarshiligi R_θJA ni oshirib thermal runaway holatini kuzating.', en: 'Raise thermal resistance R_θJA to trigger thermal runaway warning.' },
        action: { uz: 'R_θJA slayderini 200 K/W dan yuqoriga olib chiqing.', en: 'Increase R_θJA above 200 K/W.' },
        observe: { uz: 'Ogohlantirish paydo bo‘lishi va T_j ning keskin ko‘tarilishini yozib oling.', en: 'Record T_j surge and the runaway warning.' },
        why: { uz: 'Radiatorsiz korpus issiqlikni yetarli tez chiqara olmaydi.', en: 'Poor heatsinking lets self-heating outpace dissipation.' },
      },
      {
        step: { uz: 'JFET va MOSFET ga o‘tib V_GS ni o‘zgartiring.', en: 'Switch to JFET / MOSFET and sweep V_GS.' },
        action: { uz: 'Variant tugmasi orqali MOSFET ni tanlang.', en: 'Select MOSFET variant and adjust V_GS.' },
        observe: { uz: 'V_GS < V_th da kanal yopiqligini, yuqorida kvadratik o‘sishni ko‘ring.', en: 'Confirm cutoff below V_th and square-law rise above V_th.' },
        why: { uz: 'MOSFET zatvor kuchlanishi kanal zaryadini hosil qiladi.', en: 'Gate bias forms the inversion channel.' },
      },
    ],
    workedExample: {
      title: { uz: 'BJT ish nuqtasi va o‘z-o‘zini qizdirish', en: 'BJT Q-Point & Junction Temperature' },
      latex: 'I_B = \\frac{3.0 - 0.7}{47\\,\\text{k}\\Omega} = 48.9\\,\\mu\\text{A}, \\; I_C \\approx 7.34\\,\\text{mA}, \\; T_j = 25 + P_D R_{\\theta JA}',
      explanation: { uz: 'V_CE ≈ 4.66 V bo‘lganda P_D ≈ 34.2 mW; 120 K/W da ΔT ≈ 4.1°C.', en: 'At V_CE ≈ 4.66 V, P_D ≈ 34.2 mW, yielding ΔT ≈ 4.1°C rise above ambient.' },
    },
    errorAnalysis: [
      { uz: '25°C da hisoblangan nazariy I_C yuqori haroratdagi qiymatdan sezilarli farq qiladi.', en: 'Room-temperature hand calculations underpredict hot-junction current.' },
      { uz: 'Early effekti V_CE ortganda aktiv sohada biroz og‘ish keltirib chiqaradi.', en: 'Early effect causes slight upward slope in active-region I_C curves.' },
    ],
    quizzes: [
      {
        id: 't1',
        type: 'prelab',
        question: { uz: 'Kremniy BJT da harorat 10°C ga oshganda V_BE taxminan qanday o‘zgaradi?', en: 'How does V_BE of a silicon BJT change when temperature rises by 10°C?' },
        options: [{ uz: '+20 mV oshadi', en: 'Increases by +20 mV' }, { uz: '−20 mV kamayadi', en: 'Decreases by −20 mV' }, { uz: 'O‘zgarmaydi', en: 'Unchanged' }, { uz: 'Ikki baravar oshadi', en: 'Doubles' }],
        correctIndex: 1,
        explanation: { uz: 'V_BE harorat koeffitsienti taxminan −2 mV/°C.', en: 'Silicon V_BE decreases by roughly 2 mV per °C.' },
      },
      {
        id: 't2',
        type: 'quiz',
        question: { uz: 'Issiqlik qochishi (thermal runaway) ning oldini olish uchun nima yordam beradi?', en: 'Which measure helps prevent BJT thermal runaway?' },
        options: [{ uz: 'Radiator o‘rnatish va emitter rezistori qo‘shish', en: 'Heatsinking and emitter degeneration' }, { uz: 'V_CC ni maksimal oshirish', en: 'Maximizing V_CC' }, { uz: 'R_θJA ni oshirish', en: 'Increasing R_θJA' }, { uz: 'R_B ni olib tashlash', en: 'Removing R_B' }],
        correctIndex: 0,
        explanation: { uz: 'Past R_θJA (radiator) va manfiy teskari aloqa barqarorlik beradi.', en: 'Lower thermal resistance and emitter feedback stabilize the Q-point.' },
      },
    ],
    defaultParts: (params) => [
      {
        id: 'Q1',
        type: params.transistorVariant === 'pnp' ? 'bjt-pnp' : params.transistorVariant === 'jfet' ? 'jfet' : params.transistorVariant === 'mosfet' ? 'mosfet' : 'bjt-npn',
        label: 'Q1',
        valueLabel: params.transistorVariant.toUpperCase(),
        position: [0.0, 0, -0.35],
        rotationY: 0,
        terminals: [
          { id: '1', name: params.transistorVariant === 'npn' || params.transistorVariant === 'pnp' ? 'B' : 'G', offset: [-0.28, 0.08, 0] },
          { id: '2', name: params.transistorVariant === 'npn' || params.transistorVariant === 'pnp' ? 'C' : 'D', offset: [0, 0.08, 0] },
          { id: '3', name: params.transistorVariant === 'npn' || params.transistorVariant === 'pnp' ? 'E' : 'S', offset: [0.28, 0.08, 0] },
        ],
        specs: { uz: 'Sinov ostidagi tranzistor', en: 'Transistor under test' },
        isDefault: true,
      },
      {
        id: 'RB',
        type: 'resistor',
        label: 'R_B',
        valueLabel: `${(params.bjtRb / 1000).toFixed(1)} kΩ`,
        position: [-1.45, 0, -0.2],
        rotationY: 0,
        terminals: [
          { id: '1', name: '1', offset: [-0.55, 0.08, 0] },
          { id: '2', name: '2', offset: [0.55, 0.08, 0] },
        ],
        specs: { uz: 'Baza/Zatvor cheklovchi rezistori', en: 'Base/Gate bias resistor' },
        isDefault: true,
      },
      {
        id: 'RC',
        type: 'resistor',
        label: 'R_C',
        valueLabel: `${params.bjtRc} Ω`,
        position: [1.35, 0, -0.2],
        rotationY: 0,
        terminals: [
          { id: '1', name: '1', offset: [-0.55, 0.08, 0] },
          { id: '2', name: '2', offset: [0.55, 0.08, 0] },
        ],
        specs: { uz: 'Kollektor/Dren yuklama rezistori', en: 'Collector/Drain load resistor' },
        isDefault: true,
      },
    ],
    defaultWires: () => [
      { id: 'tw1', fromCompId: 'RB', fromTerminal: '2', toCompId: 'Q1', toTerminal: '1', color: '#0284c7', label: 'Base/Gate', requiredForCircuit: true },
      { id: 'tw2', fromCompId: 'RC', fromTerminal: '1', toCompId: 'Q1', toTerminal: '2', color: '#dc2626', label: 'Collector/Drain', requiredForCircuit: true },
    ],
  },

  // =========================================================================
  // LAB 3: RECTIFIERS & FILTERING
  // =========================================================================
  rectifiers: {
    id: 'rectifiers',
    number: '03',
    shortTitle: { uz: 'To‘g‘rilagichlar', en: 'Rectifiers' },
    title: { uz: 'Bir yarim davrli, ikki yarim davrli va ko‘prik to‘g‘rilagichlar', en: 'Half-Wave, Full-Wave & Bridge Rectifiers' },
    summary: {
      uz: 'AC kuchlanishni DC ga aylantirish, chiqish shakli, o‘rtacha/RMS qiymat, pulsatsiya koeffitsienti va kondensator filtratsiyasi.',
      en: 'AC-to-DC conversion, output waveforms, average/RMS voltages, ripple factor, PIV, and capacitor smoothing.',
    },
    objectives: [
      { uz: 'Bir yarim davrli, o‘rtadan chiqarilgan ikki yarim davrli va ko‘prik sxemalarini solishtirish.', en: 'Compare half-wave, center-tapped full-wave, and bridge rectifier topologies.' },
      { uz: 'Filtr kondensatori C va yuklama qarshiligi R_L ning pulsatsiya V_r(pp) ga ta’sirini o‘lchash.', en: 'Quantify the effect of C and R_L on ripple voltage V_r(pp) and ripple factor γ.' },
    ],
    prerequisites: [
      { uz: 'O‘zgaruvchan tok amplituda va RMS qiymatlari: V_pk = √2 · V_rms.', en: 'AC peak and RMS relationships (V_pk = √2 · V_rms).' },
    ],
    terminology: [
      { term: { uz: 'Pulsatsiya koeffitsienti (γ)', en: 'Ripple factor (γ)' }, def: { uz: 'AC pulsatsiya RMS qiymatining o‘rtacha DC kuchlanishga nisbati.', en: 'Ratio of ripple AC RMS voltage to average DC output.' } },
      { term: { uz: 'PIV', en: 'Peak Inverse Voltage' }, def: { uz: 'Diod berk holatda bardosh berishi kerak bo‘lgan eng katta teskari kuchlanish.', en: 'Maximum reverse voltage experienced by a non-conducting diode.' } },
    ],
    theorySections: [
      {
        heading: { uz: 'To‘g‘rilash sxemalari', en: 'Rectifier Topologies' },
        body: {
          uz: 'Bir yarim davrli to‘g‘rilagich faqat bitta yarim davrni o‘tkazadi (γ ≈ 121%). Ikki yarim davrli va ko‘prik sxemalari har ikkala yarim davrni musbat qutbga keltirib, o‘rtacha kuchlanishni ikki baravar oshiradi va pulsatsiyani γ ≈ 48.2% ga tushiradi.',
          en: 'Half-wave rectifiers pass only one polarity (γ ≈ 121%). Full-wave and bridge rectifiers flip both half-cycles positive, doubling average DC voltage and reducing unfiltered ripple to γ ≈ 48.2%.',
        },
      },
      {
        heading: { uz: 'Kondensator filtri', en: 'Capacitor Smoothing Filter' },
        body: {
          uz: 'Yuklamaga parallel ulangan elektrolitik kondensator pik qiymatda tez zaryadlanadi va manba kuchlanishi pasayganda R_L orqali eksponensial (τ = R_L·C) razryadlanadi. C yoki R_L qancha katta bo‘lsa, chiqish kuchlanishi shuncha tekis bo‘ladi.',
          en: 'A shunt filter capacitor charges near AC peaks and discharges exponentially through R_L with time constant τ = R_L·C, drastically lowering ripple.',
        },
      },
    ],
    equations: [
      {
        label: { uz: 'Filtrsiz o‘rtacha kuchlanish', en: 'Unfiltered Average DC Voltage' },
        latex: 'V_{DC} = \\frac{V_{pk,out}}{\\pi}\\;(\\text{half}), \\qquad V_{DC} = \\frac{2V_{pk,out}}{\\pi}\\;(\\text{full/bridge})',
        note: { uz: 'Ko‘prik sxemada ikkita diod tushishi ayriladi: V_pk,out = V_pk − 1.4 V.', en: 'Bridge drops two diodes (~1.4 V).' },
      },
      {
        label: { uz: 'Filtrlangan pulsatsiya', en: 'Filtered Peak-to-Peak Ripple' },
        latex: 'V_{r(pp)} \\approx \\frac{V_{pk,out}}{k \\cdot f \\cdot R_L \\cdot C}',
        note: { uz: 'k = 1 (bir yarim davrli), k = 2 (ikki yarim davrli / ko‘prik).', en: 'k = 1 half-wave, k = 2 full-wave/bridge.' },
      },
    ],
    symbols: [
      { sym: 'V_{rms}', desc: { uz: 'Izolyatsiyalangan AC manba kuchlanishi', en: 'Isolated AC source RMS' }, unit: 'V' },
      { sym: 'R_L', desc: { uz: 'Yuklama qarshiligi', en: 'Load resistance' }, unit: 'Ω' },
      { sym: 'C', desc: { uz: 'Filtr kondensatori', en: 'Filter capacitor' }, unit: 'µF' },
      { sym: 'γ', desc: { uz: 'Pulsatsiya koeffitsienti', en: 'Ripple factor' }, unit: '%' },
    ],
    limitations: [
      { uz: 'Transformator o‘ram qarshiligi va diodning o‘tish sig‘imi soddalashtirilgan.', en: 'Transformer winding impedance and ESR of electrolytic capacitors are omitted.' },
    ],
    equipment: [
      { uz: 'Izolyatsiyalangan past kuchlanishli AC manba (≤ 24 V RMS)', en: 'Isolated low-voltage AC supply (≤ 24 V RMS)' },
      { uz: '4 × 1N4007 diodlar, elektrolitik kondensator, R_L rezistor', en: '4 × 1N4007 diodes, electrolytic filter capacitor, R_L load' },
      { uz: '2 kanalli ossillograf', en: 'Dual-channel oscilloscope' },
    ],
    procedure: [
      {
        step: { uz: 'Filtr kondensatorini o‘chiring va bir yarim davrli hamda ko‘prik sxemalarini solishtiring.', en: 'Disable the filter capacitor and compare half-wave vs bridge output.' },
        action: { uz: 'Kondensator kalitini o‘chiring va sxemani almashtiring.', en: 'Toggle capacitor OFF and switch topology.' },
        observe: { uz: 'Ko‘prikda pulsatsiya chastotasi 2f = 100 Hz va V_DC ikki baravar yuqori ekanini ko‘ring.', en: 'Notice ripple frequency doubles to 2f (100 Hz) and V_DC roughly doubles.' },
        why: { uz: 'Har ikkala yarim davr yuklamaga bir xil yo‘nalishda uzatiladi.', en: 'Both half-cycles conduct into R_L.' },
      },
      {
        step: { uz: 'Filtr kondensatorini yoqing va 47 µF → 470 µF → 1000 µF qilib o‘lchang.', en: 'Enable the capacitor and sweep 47 µF → 470 µF → 1000 µF.' },
        action: { uz: 'C slayderini oshiring.', en: 'Increase capacitance C.' },
        observe: { uz: 'Chiqish to‘lqini tekislanib, V_r(pp) keskin kamayishini yozing.', en: 'Record V_r(pp) dropping sharply as τ = R_L·C grows.' },
        why: { uz: 'Katta vaqt doimiysi разрядни sekinlashtiradi.', en: 'Larger time constant slows discharge between peaks.' },
      },
    ],
    workedExample: {
      title: { uz: 'Ko‘prik to‘g‘rilagich pulsatsiyasi', en: 'Bridge Rectifier Ripple' },
      latex: 'V_{pk,out} = 12\\sqrt{2} - 1.4 = 15.57\\,\\text{V}, \\quad V_{r(pp)} = \\frac{15.57}{2 \\cdot 50 \\cdot 470 \\cdot 470\\times 10^{-6}} \\approx 0.70\\,\\text{V}',
      explanation: { uz: '470 µF kondensator 470 Ω yuklamada pulsatsiyani 1 V dan pastga tushiradi.', en: 'A 470 µF capacitor keeps ripple below 1 V on a 470 Ω load.' },
    },
    errorAnalysis: [
      { uz: 'Taxminiy V_r(pp) formulasi kichik C qiymatlarida biroz yuqori xatolik beradi.', en: 'Linear ripple approximation diverges from exact ODE when C is very small.' },
    ],
    quizzes: [
      {
        id: 'r1',
        type: 'prelab',
        question: { uz: '50 Hz AC ni ko‘prik to‘g‘rilagichda to‘g‘rilaganda pulsatsiya chastotasi nechaga teng?', en: 'What is the ripple frequency of a bridge rectifier fed with 50 Hz AC?' },
        options: [{ uz: '25 Hz', en: '25 Hz' }, { uz: '50 Hz', en: '50 Hz' }, { uz: '100 Hz', en: '100 Hz' }, { uz: '200 Hz', en: '200 Hz' }],
        correctIndex: 2,
        explanation: { uz: 'Ikki yarim davrli to‘g‘rilashda chastota 2f = 100 Hz.', en: 'Full-wave/bridge rectification doubles frequency to 2f = 100 Hz.' },
      },
    ],
    defaultParts: (params) => [
      { id: 'D1', type: 'diode', label: 'D1', valueLabel: '1N4007', position: [-1.1, 0, -0.55], rotationY: 0, terminals: [{ id: 'A', name: 'A', offset: [-0.45, 0.08, 0] }, { id: 'K', name: 'K', offset: [0.45, 0.08, 0] }], specs: { uz: 'To‘g‘rilagich diod 1', en: 'Rectifier diode 1' }, isDefault: true },
      { id: 'D2', type: 'diode', label: 'D2', valueLabel: '1N4007', position: [-1.1, 0, 0.15], rotationY: 0, terminals: [{ id: 'A', name: 'A', offset: [-0.45, 0.08, 0] }, { id: 'K', name: 'K', offset: [0.45, 0.08, 0] }], specs: { uz: 'To‘g‘rilagich diod 2', en: 'Rectifier diode 2' }, isDefault: true },
      { id: 'C1', type: 'capacitor-elec', label: 'C1', valueLabel: `${params.rectFilterCapUf} µF`, position: [0.35, 0, -0.2], rotationY: 0, terminals: [{ id: '+', name: '+', offset: [-0.14, 0.08, 0] }, { id: '-', name: '−', offset: [0.14, 0.08, 0] }], specs: { uz: 'Filtr elektrolitik kondensatori', en: 'Electrolytic smoothing capacitor' }, isDefault: true },
      { id: 'RL', type: 'resistor', label: 'R_L', valueLabel: `${params.rectLoadR} Ω`, position: [1.35, 0, -0.2], rotationY: 0, terminals: [{ id: '1', name: '1', offset: [-0.55, 0.08, 0] }, { id: '2', name: '2', offset: [0.55, 0.08, 0] }], specs: { uz: 'Yuklama qarshiligi', en: 'Load resistor' }, isDefault: true },
    ],
    defaultWires: () => [
      { id: 'rw1', fromCompId: 'D1', fromTerminal: 'K', toCompId: 'C1', toTerminal: '+', color: '#dc2626', label: '+V_DC Bus', requiredForCircuit: true },
      { id: 'rw2', fromCompId: 'C1', fromTerminal: '+', toCompId: 'RL', toTerminal: '1', color: '#dc2626', label: 'Load +', requiredForCircuit: true },
      { id: 'rw3', fromCompId: 'C1', fromTerminal: '-', toCompId: 'RL', toTerminal: '2', color: '#0f172a', label: 'GND', requiredForCircuit: true },
    ],
  },

  // =========================================================================
  // LAB 4: TRIAC (SIMISTOR) PHASE CONTROL
  // =========================================================================
  triac: {
    id: 'triac',
    number: '04',
    shortTitle: { uz: 'Simistor (TRIAC)', en: 'TRIAC Control' },
    title: { uz: 'Simistor (TRIAC) va fazaviy quvvat boshqaruvi', en: 'TRIAC Triggering & Phase Control' },
    summary: {
      uz: 'MT1/MT2/G terminallari, ochish burchagi α, qulflanish va ushlab turish toki (I_H) hamda AC quvvatini boshqarish.',
      en: 'MT1/MT2/Gate structure, firing angle α, latching/holding current I_H, and bidirectional low-voltage AC phase control.',
    },
    objectives: [
      { uz: 'Simistorning ikki yo‘nalishli o‘tkazish va noldan o‘tishda o‘chish xususiyatini o‘rganish.', en: 'Understand bidirectional conduction and zero-crossing commutation.' },
      { uz: 'Ochish burchagi α ning yuklama V_RMS va quvvatiga ta’sirini aniqlash.', en: 'Measure how firing angle α controls load RMS voltage and power.' },
    ],
    prerequisites: [
      { uz: 'AC sinusoida va samarali (RMS) qiymat integrali.', en: 'AC sine waveforms and RMS calculation.' },
    ],
    terminology: [
      { term: { uz: 'Ochish burchagi (α)', en: 'Firing angle (α)' }, def: { uz: 'Har bir yarim davrda Gate impulsi beriladigan burchak (0°–175°).', en: 'Phase delay angle where the gate pulse triggers conduction.' } },
      { term: { uz: 'Ushlab turish toki (I_H)', en: 'Holding current (I_H)' }, def: { uz: 'Simistorni ochiq holatda ushlab turish uchun zarur minimal tok.', en: 'Minimum load current needed to keep the TRIAC latched ON.' } },
    ],
    theorySections: [
      {
        heading: { uz: 'Simistor tuzilishi va boshqaruvi', en: 'TRIAC Structure & Commutation' },
        body: {
          uz: 'TRIAC (simistor) antiparallel ulangan ikkita tiristor vazifasini bajaradi. Gate (G) ga I_GT dan katta qisqa impuls berilganda MT1–MT2 orasida o‘tish ochiladi va tok noldan o‘tib I_H dan pasaymaguncha yopilmaydi. Shuning uchun α burchagini 0° dan 175° gacha o‘zgartirib, yuklama quvvatini ravon boshqarish mumkin.',
          en: 'A TRIAC acts like two inverse-parallel SCRs sharing a single gate terminal. Once gate current exceeds I_GT, the device latches ON in either polarity and turns off naturally near zero-crossing when current drops below I_H.',
        },
      },
      {
        heading: { uz: 'Xavfsizlik eslatmasi', en: 'Low-Voltage Isolation Warning' },
        body: {
          uz: 'Amaliy 3D tajriba izolyatsiyalangan 6–24 V RMS transformator kuchlanishida o‘tkaziladi. 220 V tarmoq bilan ishlash faqat nazariy ko‘rib chiqiladi va optotiristor izolyatsiyasi shart.',
          en: 'Bench experiments run exclusively on isolated 6–24 V RMS AC. Real mains dimmer circuits require opto-isolator drivers and strict electrical safety.',
        },
      },
    ],
    equations: [
      {
        label: { uz: 'Fazaviy boshqaruvda V_RMS(α)', en: 'Phase-Controlled RMS Voltage' },
        latex: 'V_{RMS}(\\alpha) = V_s \\sqrt{1 - \\frac{\\alpha}{\\pi} + \\frac{\\sin(2\\alpha)}{2\\pi}}',
        note: { uz: 'α radianlarda; aktiv yuklama uchun.', en: 'With α in radians for resistive load.' },
      },
      {
        label: { uz: 'O‘tkazish burchagi va quvvat', en: 'Conduction Angle & Power' },
        latex: '\\theta_c = 180^{\\circ} - \\alpha, \\qquad P(\\alpha) = \\frac{V_{RMS}^2(\\alpha)}{R_L}',
        note: { uz: 'α = 90° da quvvat maksimal qiymatning 50% ga teng.', en: 'At α = 90°, resistive load power is 50% of max.' },
      },
    ],
    symbols: [
      { sym: 'α', desc: { uz: 'Ochish burchagi', en: 'Firing angle' }, unit: '°' },
      { sym: 'I_{GT}', desc: { uz: 'Minimal ochish toki (≈10 mA)', en: 'Gate trigger current (~10 mA)' }, unit: 'mA' },
      { sym: 'I_H', desc: { uz: 'Ushlab turish toki', en: 'Holding current' }, unit: 'mA' },
    ],
    limitations: [
      { uz: 'Induktiv yuklama oqish fazasi soddalashtirilgan; dV/dt snubber zanjiri modellashtirilmagan.', en: 'Inductive lag is approximated; dV/dt snubber networks are omitted.' },
    ],
    equipment: [
      { uz: 'BT136 / BTA08 simistor (TO-220)', en: 'BT136 TRIAC (TO-220)' },
      { uz: 'Izolyatsiyalangan 12–24 V RMS AC manba', en: 'Isolated 12–24 V RMS AC source' },
      { uz: 'Gate impuls generatori va ossillograf', en: 'Gate trigger generator & oscilloscope' },
    ],
    procedure: [
      {
        step: { uz: 'α burchagini 30°, 90° va 135° ga sozlab ossillogrammani kuzating.', en: 'Sweep firing angle α across 30°, 90°, and 135°.' },
        action: { uz: 'α slayderini o‘zgartiring.', en: 'Adjust the firing angle slider.' },
        observe: { uz: 'Sinusoidaning bosh qismi kesilishini va V_RMS pasayishini ko‘ring.', en: 'Observe the leading edge of each half-cycle chopped off and V_RMS drop.' },
        why: { uz: 'Simistor faqat α burchagidan keyin tok o‘tkazadi.', en: 'The TRIAC blocks until triggered at α.' },
      },
      {
        step: { uz: 'Gate toki I_G ni 5 mA gacha pasaytiring.', en: 'Lower gate trigger current I_G to 5 mA.' },
        action: { uz: 'I_G slayderini 10 mA dan pastga tushiring.', en: 'Set I_G below 10 mA.' },
        observe: { uz: 'Chiqish kuchlanishi 0 V ga tushishi va ogohlantirish chiqishini tekshiring.', en: 'Confirm output drops to 0 V with gate warning.' },
        why: { uz: 'I_G < I_GT bo‘lganda simistor qulflanmaydi.', en: 'Insufficient gate current fails to latch the device.' },
      },
    ],
    workedExample: {
      title: { uz: 'α = 90° da V_RMS va quvvat', en: 'RMS Voltage at α = 90°' },
      latex: 'V_{RMS}(90^{\\circ}) = 12\\sqrt{1 - 0.5 + 0} = \\frac{12}{\\sqrt{2}} \\approx 8.49\\,\\text{V}',
      explanation: { uz: '100 Ω yuklamada quvvat 1.44 W dan 0.72 W (50%) ga tushadi.', en: 'Power into 100 Ω drops from 1.44 W to 0.72 W (exactly 50%).' },
    },
    errorAnalysis: [
      { uz: 'Haqiqiy simistorda ≈1.1 V o‘tish kuchlanish tushishi V_RMS ni biroz pasaytiradi.', en: 'On-state voltage drop (~1.1 V) lowers simulated RMS vs ideal formula.' },
    ],
    quizzes: [
      {
        id: 'tr1',
        type: 'quiz',
        question: { uz: 'Simistor α = 90° da aktiv yuklamaga qancha quvvat uzatadi?', en: 'What fraction of maximum power reaches a resistive load at α = 90°?' },
        options: [{ uz: '25%', en: '25%' }, { uz: '50%', en: '50%' }, { uz: '70.7%', en: '70.7%' }, { uz: '100%', en: '100%' }],
        correctIndex: 1,
        explanation: { uz: 'Sinusoidaning yarmi o‘tgani sababli P(90°) = P_max / 2.', en: 'Symmetric half-period conduction transfers exactly half power.' },
      },
    ],
    defaultParts: (params) => [
      { id: 'U1', type: 'triac', label: 'U1', valueLabel: 'BT136', position: [-0.25, 0, -0.35], rotationY: 0, terminals: [{ id: 'MT1', name: 'MT1', offset: [-0.28, 0.08, 0] }, { id: 'MT2', name: 'MT2', offset: [0, 0.08, 0] }, { id: 'G', name: 'Gate', offset: [0.28, 0.08, 0] }], specs: { uz: 'Simistor TO-220 (izolyatsiyalangan 24V max)', en: 'TRIAC TO-220 (isolated low voltage)' }, isDefault: true },
      { id: 'RL', type: 'resistor', label: 'R_L', valueLabel: `${params.triacLoadR} Ω`, position: [1.3, 0, -0.2], rotationY: 0, terminals: [{ id: '1', name: '1', offset: [-0.55, 0.08, 0] }, { id: '2', name: '2', offset: [0.55, 0.08, 0] }], specs: { uz: 'AC yuklama qarshiligi', en: 'AC load resistor' }, isDefault: true },
      { id: 'RG', type: 'resistor', label: 'R_G', valueLabel: '220 Ω', position: [-1.45, 0, 0.15], rotationY: 0, terminals: [{ id: '1', name: '1', offset: [-0.55, 0.08, 0] }, { id: '2', name: '2', offset: [0.55, 0.08, 0] }], specs: { uz: 'Gate cheklovchi rezistor', en: 'Gate current resistor' }, isDefault: true },
    ],
    defaultWires: () => [
      { id: 'trw1', fromCompId: 'U1', fromTerminal: 'MT2', toCompId: 'RL', toTerminal: '1', color: '#dc2626', label: 'Switched AC', requiredForCircuit: true },
      { id: 'trw2', fromCompId: 'RG', fromTerminal: '2', toCompId: 'U1', toTerminal: 'G', color: '#d97706', label: 'Gate Pulse', requiredForCircuit: true },
    ],
  },

  // =========================================================================
  // LAB 5: ELECTRONIC OSCILLATORS
  // =========================================================================
  oscillators: {
    id: 'oscillators',
    number: '05',
    shortTitle: { uz: 'Generatorlar', en: 'Oscillators' },
    title: { uz: 'RC, LC, Vin ko‘prigi va 555 generatorlar', en: 'RC, LC, Wien Bridge & 555 Oscillators' },
    summary: {
      uz: 'Musbat teskari aloqa, Barkgauzen sharti, RC/LC/Wien/555 chastota formulalari va to‘lqin shakli tahlili.',
      en: 'Positive feedback, Barkhausen criterion, frequency formulas, and live waveforms for RC phase-shift, LC, Wien bridge, and 555 astable generators.',
    },
    objectives: [
      { uz: 'Barkgauzen tebranish shartini (|A·β| ≥ 1, φ = 0°) amalda sinash.', en: 'Verify the Barkhausen criterion (|A·β| ≥ 1, phase = 0°).' },
      { uz: 'R, C va L qiymatlarining f₀ va to‘ldirish koeffitsienti D ga ta’sirini o‘lchash.', en: 'Determine how R, C, and L control oscillation frequency f₀ and duty cycle.' },
    ],
    prerequisites: [
      { uz: 'Rezonans va RC fazaviy surilish asoslari.', en: 'Basic RC phase shift and LC resonance.' },
    ],
    terminology: [
      { term: { uz: 'Barkgauzen sharti', en: 'Barkhausen criterion' }, def: { uz: 'Barqaror tebranish uchun halqa kuchaytirishi |Aβ| ≥ 1 va faza siljishi 360° bo‘lishi kerak.', en: 'Loop gain |Aβ| ≥ 1 with total phase shift of 0° or 360°.' } },
      { term: { uz: 'To‘ldirish koeffitsienti (D)', en: 'Duty cycle (D)' }, def: { uz: 'To‘g‘ri burchakli impulsning yuqori holat davomiyligining to‘liq davrga nisbati.', en: 'Fraction of one period spent in the HIGH output state.' } },
    ],
    theorySections: [
      {
        heading: { uz: 'Sinusoidal va relaksatsion generatorlar', en: 'Sinusoidal vs Relaxation Oscillators' },
        body: {
          uz: 'Vin ko‘prigi va RC fazaviy surilish generatorlari audio diapazonda sinusoida yaratadi. LC Colpitts konturi yuqori chastotalar uchun mos. 555 taymeri esa kondensatorni 1/3 V_CC va 2/3 V_CC orasida zaryadlab-razryadlab barqaror to‘g‘ri burchakli impuls chiqaradi.',
          en: 'Wien bridge and RC phase-shift circuits generate low-distortion sine waves at audio frequencies. LC tanks excel at RF. The NE555 astable oscillator creates square waves by charging and discharging a timing capacitor between 1/3 and 2/3 V_CC.',
        },
      },
    ],
    equations: [
      {
        label: { uz: 'RC fazaviy surilish', en: 'RC Phase-Shift Frequency' },
        latex: 'f_0 = \\frac{1}{2\\pi R C \\sqrt{6}}, \\quad A_{v,\\min} = 29',
        note: { uz: 'Uch zanjirli RC filtr 180° burilish beradi.', en: 'Three RC sections provide 180° phase shift.' },
      },
      {
        label: { uz: 'Vin ko‘prigi / LC Colpitts', en: 'Wien Bridge & LC Tank' },
        latex: 'f_{\\text{Wien}} = \\frac{1}{2\\pi R C}\\;(A_v \\ge 3), \\qquad f_{\\text{LC}} = \\frac{1}{2\\pi\\sqrt{L C_{eq}}}',
        note: { uz: 'C_eq = C/2 teng kondensatorlar uchun.', en: 'C_eq = C/2 for equal tank capacitors.' },
      },
      {
        label: { uz: '555 Taymer (Astable)', en: '555 Timer Astable' },
        latex: 'f_0 = \\frac{1.44}{(R_1 + 2R_2)C}, \\qquad D = \\frac{R_1 + R_2}{R_1 + 2R_2}',
        note: { uz: 'R_1 va R_2 — Om, C — Faradda.', en: 'R in Ω, C in Farads.' },
      },
    ],
    symbols: [
      { sym: 'f_0', desc: { uz: 'Tebranish chastotasi', en: 'Oscillation frequency' }, unit: 'Hz' },
      { sym: 'A\\cdot\\beta', desc: { uz: 'Halqa kuchaytirish koeffitsienti', en: 'Loop gain product' }, unit: '—' },
      { sym: 'D', desc: { uz: 'To‘ldirish koeffitsienti', en: 'Duty cycle' }, unit: '%' },
    ],
    limitations: [
      { uz: 'Op-amp cheklanish (slew-rate) va chiziqli bo‘lmagan amplituda stabilizatsiyasi soddalashtirilgan.', en: 'Op-amp slew-rate limits and diode AGC amplitude stabilization are simplified.' },
    ],
    equipment: [
      { uz: 'NE555 taymer, RC/LC elementlar to‘plami', en: 'NE555 timer IC, R/C/L network kit' },
      { uz: 'DC ta’minot manbai (5–15 V) va ossillograf', en: 'DC power supply (5–15 V) & oscilloscope' },
    ],
    procedure: [
      {
        step: { uz: 'Vin ko‘prigida kuchaytirishni 2.5 va 3.2 ga qo‘yib solishtiring.', en: 'In Wien bridge mode, compare gain A = 2.5 vs A = 3.2.' },
        action: { uz: 'Halqa kuchaytirishi (Gain) slayderini suring.', en: 'Adjust loop gain slider.' },
        observe: { uz: 'A < 3 da tebranish so‘nishini, A ≥ 3 da barqaror sinusoida chiqishini ko‘ring.', en: 'Confirm decay below gain 3.0 and sustained sine above 3.0.' },
        why: { uz: 'Barkgauzen sharti Vin ko‘prigi uchun A ≥ 3 ni talab qiladi.', en: 'Wien feedback attenuation is β = 1/3.' },
      },
      {
        step: { uz: '555 taymer rejimiga o‘ting va R2 hamda C ni o‘zgartiring.', en: 'Switch to 555 Timer astable and vary R2 and C.' },
        action: { uz: 'Variant tugmasidan NE555 ni tanlang.', en: 'Select NE555 oscillator.' },
        observe: { uz: 'CH1 da to‘g‘ri burchakli impuls, CH2 da kondensator eksponensial egri chizig‘ini kuzating.', en: 'Observe square wave on CH1 and capacitor charge/discharge on CH2.' },
        why: { uz: 'Komparatorlar V_C ni 1/3 va 2/3 V_CC oralig‘ida ushlab turadi.', en: 'Internal comparators toggle at 1/3 and 2/3 V_CC.' },
      },
    ],
    workedExample: {
      title: { uz: '555 taymer chastotasi', en: '555 Timer Astable Frequency' },
      latex: 'f_0 = \\frac{1.44}{(10\\,\\text{k}\\Omega + 2\\cdot 22\\,\\text{k}\\Omega) \\cdot 10\\,\\text{nF}} \\approx 2.67\\,\\text{kHz}',
      explanation: { uz: 'To‘ldirish koeffitsienti D = (10 + 22) / (10 + 44) ≈ 59.3%.', en: 'Duty cycle D = 32 / 54 ≈ 59.3%.' },
    },
    errorAnalysis: [
      { uz: 'Kondensator tolerantligi (±5–10%) amaliy chastotani nazariydan siljitadi.', en: 'Real component tolerance (±5–10%) shifts measured oscillation frequency.' },
    ],
    quizzes: [
      {
        id: 'o1',
        type: 'quiz',
        question: { uz: 'Vin ko‘prigi generatori barqaror ishlashi uchun kuchaytirish kamida nechaga teng?', en: 'What is the minimum voltage gain required for a Wien bridge oscillator?' },
        options: [{ uz: '1', en: '1' }, { uz: '3', en: '3' }, { uz: '10', en: '10' }, { uz: '29', en: '29' }],
        correctIndex: 1,
        explanation: { uz: 'Vin ko‘prigi β = 1/3 bo‘lgani uchun A ≥ 3 talab qilinadi.', en: 'Because the Wien network attenuates by 1/3, loop gain ≥ 1 requires A ≥ 3.' },
      },
    ],
    defaultParts: (params) => [
      { id: 'IC1', type: 'ic-555', label: 'U1', valueLabel: params.oscillatorVariant === 'timer-555' ? 'NE555' : 'OP-AMP', position: [-0.3, 0, -0.35], rotationY: 0, terminals: [{ id: '1', name: 'GND', offset: [-0.3, 0.08, 0.28] }, { id: '3', name: 'OUT', offset: [0.3, 0.08, 0.28] }, { id: '8', name: 'VCC', offset: [-0.3, 0.08, -0.28] }], specs: { uz: 'Faol kuchaytirgich / taymer mikrosxemasi', en: 'Active amplifier / timer IC' }, isDefault: true },
      { id: 'R1', type: 'resistor', label: 'R1', valueLabel: `${(params.oscR / 1000).toFixed(1)} kΩ`, position: [-1.45, 0, 0.1], rotationY: 0, terminals: [{ id: '1', name: '1', offset: [-0.55, 0.08, 0] }, { id: '2', name: '2', offset: [0.55, 0.08, 0] }], specs: { uz: 'Chastota belgilovchi rezistor', en: 'Frequency-setting resistor' }, isDefault: true },
      { id: 'C1', type: 'capacitor-ceramic', label: 'C1', valueLabel: `${params.oscCnf} nF`, position: [0.8, 0, -0.15], rotationY: 0, terminals: [{ id: '1', name: '1', offset: [-0.14, 0.08, 0] }, { id: '2', name: '2', offset: [0.14, 0.08, 0] }], specs: { uz: 'Rezonans / tayming kondensatori', en: 'Timing / tank capacitor' }, isDefault: true },
      ...(params.oscillatorVariant === 'lc-colpitts'
        ? [{ id: 'L1', type: 'inductor' as const, label: 'L1', valueLabel: `${params.oscLmH} mH`, position: [1.55, 0, -0.35] as [number, number, number], rotationY: 0, terminals: [{ id: '1', name: '1', offset: [-0.4, 0.08, 0] as [number, number, number] }, { id: '2', name: '2', offset: [0.4, 0.08, 0] as [number, number, number] }], specs: { uz: 'LC kontur induktiv g‘altagi', en: 'LC tank inductor' }, isDefault: true }]
        : []),
    ],
    defaultWires: () => [
      { id: 'ow1', fromCompId: 'R1', fromTerminal: '2', toCompId: 'IC1', toTerminal: '1', color: '#0284c7', label: 'Timing R', requiredForCircuit: true },
      { id: 'ow2', fromCompId: 'IC1', fromTerminal: '3', toCompId: 'C1', toTerminal: '1', color: '#059669', label: 'Feedback', requiredForCircuit: true },
    ],
  },
};
