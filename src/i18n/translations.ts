import { Language } from '../types/lab';

export const UI_TEXT: Record<Language, {
  brand: string;
  nav: {
    home: string;
    labs: string;
    theory: string;
    tools: string;
    reports: string;
    about: string;
  };
  common: {
    openLab: string;
    run: string;
    pause: string;
    reset: string;
    record: string;
    exportCsv: string;
    exportHtml: string;
    saveReport: string;
    clear: string;
    delete: string;
    search: string;
    theoretical: string;
    simulated: string;
    instrument: string;
    errorPercent: string;
    unit: string;
    safetyTitle: string;
    safetyText: string;
    noData: string;
    all: string;
    basic: string;
    intermediate: string;
    advanced: string;
    solve: string;
    submitQuiz: string;
    correct: string;
    incorrect: string;
    score: string;
    warning: string;
    fault: string;
    ok: string;
  };
  workbench: {
    view3d: string;
    viewSchematic: string;
    viewSplit: string;
    selectMode: string;
    wireMode: string;
    moveMode: string;
    rotatePart: string;
    addComponent: string;
    resetCircuit: string;
    probeLabel: string;
    probeValid: string;
    probeOpen: string;
    probeReversed: string;
    probeShorted: string;
    tabs: {
      instruments: string;
      graphs: string;
      measurements: string;
      theory: string;
      procedure: string;
      quiz: string;
    };
    parameters: string;
    cameraPresets: string;
    selectedPart: string;
    noPartSelected: string;
    wireHint: string;
    wireCreated: string;
    wireRemoved: string;
    wiresCount: string;
  };
  home: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    labsHeading: string;
    labsDesc: string;
    featuresHeading: string;
    features: { title: string; desc: string }[];
  };
  tools: {
    formulaTab: string;
    solverTab: string;
    formulaSearchPlaceholder: string;
    solverHint: string;
    stepsTitle: string;
    resultLabel: string;
  };
  reports: {
    title: string;
    tasksTab: string;
    reportsTab: string;
    studentName: string;
    groupName: string;
    observations: string;
    conclusions: string;
    savedList: string;
    noReports: string;
    completedSteps: string;
    quizScore: string;
  };
  about: {
    title: string;
    subtitle: string;
    modelsHeading: string;
    limitationsHeading: string;
    safetyHeading: string;
  };
}> = {
  uz: {
    brand: 'VoltLab 3D',
    nav: {
      home: 'Bosh sahifa',
      labs: 'Laboratoriyalar',
      theory: 'Nazariya',
      tools: 'Formulalar',
      reports: 'Hisobotlar',
      about: 'Loyiha haqida',
    },
    common: {
      openLab: 'Laboratoriyani ochish',
      run: 'Ishga tushirish',
      pause: 'To‘xtatish',
      reset: 'Qayta tiklash',
      record: 'O‘lchovni yozish',
      exportCsv: 'CSV yuklash',
      exportHtml: 'HTML / PDF hisobot',
      saveReport: 'Hisobotni saqlash',
      clear: 'Tozalash',
      delete: 'O‘chirish',
      search: 'Qidirish...',
      theoretical: 'Nazariy',
      simulated: 'Simulyatsiya',
      instrument: 'Asbob ko‘rsatkichi',
      errorPercent: 'Xatolik (%)',
      unit: 'Birlik',
      safetyTitle: 'Xavfsizlik eslatmasi',
      safetyText: 'Barcha virtual tajribalar izolyatsiyalangan past kuchlanish (≤ 24 V RMS) rejimida bajariladi. Tarmoq kuchlanishi (220 V AC) faqat nazariy tahlil uchun ko‘rib chiqiladi.',
      noData: 'Hozircha saqlangan ma’lumotlar yo‘q.',
      all: 'Barchasi',
      basic: 'Boshlang‘ich',
      intermediate: 'O‘rta',
      advanced: 'Murakkab',
      solve: 'Hisoblash',
      submitQuiz: 'Javoblarni tekshirish',
      correct: 'To‘g‘ri',
      incorrect: 'Noto‘g‘ri',
      score: 'Natija',
      warning: 'Ogohlantirish',
      fault: 'Xatolik',
      ok: 'Me’yorda',
    },
    workbench: {
      view3d: '3D stol',
      viewSchematic: 'Sxema',
      viewSplit: 'Ikkalasini ko‘rish',
      selectMode: 'Tanlash',
      wireMode: 'Sim ulash',
      moveMode: 'Siljitish',
      rotatePart: '90° aylantirish',
      addComponent: 'Detal qo‘shish',
      resetCircuit: 'Zanjirni tiklash',
      probeLabel: 'Shup holati',
      probeValid: 'To‘g‘ri ulangan',
      probeOpen: 'Ulanmagan (ochiq)',
      probeReversed: 'Teskari qutb',
      probeShorted: 'Qisqa tutashuv',
      tabs: {
        instruments: 'Asboblar',
        graphs: 'Grafiklar',
        measurements: 'O‘lchovlar',
        theory: 'Nazariya',
        procedure: 'Tajriba tartibi',
        quiz: 'Sinov test',
      },
      parameters: 'Zanjir parametrlari',
      cameraPresets: 'Kamera',
      selectedPart: 'Tanlangan element',
      noPartSelected: 'Tekshirish uchun 3D detaldagi korpusni bosing.',
      wireHint: 'Birinchi terminalni, so‘ng ikkinchi terminalni bosib sim ulang. Mavjud simni o‘chirish uchun ustiga bosing.',
      wireCreated: 'Yangi sim ulandi',
      wireRemoved: 'Sim uzildi',
      wiresCount: 'Simlar',
    },
    home: {
      title: 'Universitet darajasidagi 3D elektronika virtual laboratoriyasi',
      subtitle: 'Diodlar, BJT va FET tranzistorlar (harorat siljishi bilan), to‘g‘rilagichlar, simistor fazaviy boshqaruvi va generatorlarni real fizik modellar, 3D maket va jonli o‘lchash asboblari yordamida o‘rganing.',
      primaryCta: '3D laboratoriyani boshlash',
      secondaryCta: 'Nazariya va formulalar',
      labsHeading: 'Beshta amaliy laboratoriya ishi',
      labsDesc: 'Har bir laboratoriya interaktiv 3D montaj platasi, prinsipial sxema, nazariy asos, hisob-kitob misoli, ossillograf/multimetr va nazorat savollarini o‘z ichiga oladi.',
      featuresHeading: 'Laboratoriya imkoniyatlari',
      features: [
        {
          title: 'Haqiqiy SI fizik modellar',
          desc: 'Shockley tenglamasi, Ebers-Moll va issiqlik qochishi, kondensator zaryadlanish-razryadlanish ODE, TRIAC qulflanish modeli va Barkgauzen tebranish shartlari.',
        },
        {
          title: 'Interaktiv 3D ish stoli',
          desc: 'Maket platasi (breadboard), DO-41/TO-92/TO-220/DIP-8 korpuslari, rangli qarshiliklar, LED yorqinligi, ossillograf va multimetr ekranlari real vaqtda yangilanadi.',
        },
        {
          title: 'Ikki tilli tahlil va eksport',
          desc: 'O‘zbek va ingliz tillarida holatni yo‘qotmasdan almashish, nazariy-amaliy solishtirish jadvali, CSV hamda chop etiladigan HTML/PDF hisobot.',
        },
      ],
    },
    tools: {
      formulaTab: 'Formulalar kutubxonasi',
      solverTab: 'Masala yechgich',
      formulaSearchPlaceholder: 'Formula yoki kattalik bo‘yicha qidirish (masalan: Shockley, ripple, 555)...',
      solverHint: 'Qiymatlarni kiriting va bosqichma-bosqich yechim hamda SI birliklarini kuzating.',
      stepsTitle: 'Bosqichma-bosqich yechim',
      resultLabel: 'Yakuniy javob',
    },
    reports: {
      title: 'Topshiriqlar va laboratoriya hisobotlari',
      tasksTab: 'Bajarilgan bosqichlar va testlar',
      reportsTab: 'Saqlangan hisobotlar',
      studentName: 'Talaba F.I.Sh.',
      groupName: 'Guruh',
      observations: 'Tajriba kuzatuvlari',
      conclusions: 'Xulosa',
      savedList: 'Saqlangan hisobotlar ro‘yxati',
      noReports: 'Hali hisobot saqlanmagan. Laboratoriyada o‘lchovlar olib, hisobotni saqlang.',
      completedSteps: 'Bajarilgan qadamlar',
      quizScore: 'Test natijasi',
    },
    about: {
      title: 'Loyiha va fizik modellar haqida',
      subtitle: 'VoltLab 3D muhandislik talabalari uchun yarimo‘tkazgich asboblari va analog sxemalarni xavfsiz, interaktiv o‘rganish muhitidir.',
      modelsHeading: 'Qo‘llanilgan matematik modellar',
      limitationsHeading: 'Model soddalashtirishlari va cheklovlar',
      safetyHeading: 'Elektr xavfsizligi siyosati',
    },
  },
  en: {
    brand: 'VoltLab 3D',
    nav: {
      home: 'Home',
      labs: 'Labs',
      theory: 'Theory',
      tools: 'Tools',
      reports: 'Reports',
      about: 'About',
    },
    common: {
      openLab: 'Open Lab',
      run: 'Run',
      pause: 'Pause',
      reset: 'Reset',
      record: 'Record Reading',
      exportCsv: 'Export CSV',
      exportHtml: 'HTML / PDF Report',
      saveReport: 'Save Report',
      clear: 'Clear',
      delete: 'Delete',
      search: 'Search...',
      theoretical: 'Theoretical',
      simulated: 'Simulated',
      instrument: 'Instrument',
      errorPercent: 'Error (%)',
      unit: 'Unit',
      safetyTitle: 'Safety Notice',
      safetyText: 'All virtual experiments operate under isolated low-voltage conditions (≤ 24 V RMS). Mains voltage (220 V AC) work is treated as theory only.',
      noData: 'No saved data yet.',
      all: 'All',
      basic: 'Basic',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
      solve: 'Calculate',
      submitQuiz: 'Check Answers',
      correct: 'Correct',
      incorrect: 'Incorrect',
      score: 'Score',
      warning: 'Warning',
      fault: 'Fault',
      ok: 'Nominal',
    },
    workbench: {
      view3d: '3D Bench',
      viewSchematic: 'Schematic',
      viewSplit: 'Split View',
      selectMode: 'Select',
      wireMode: 'Wire',
      moveMode: 'Move',
      rotatePart: 'Rotate 90°',
      addComponent: 'Add Part',
      resetCircuit: 'Reset Circuit',
      probeLabel: 'Probe state',
      probeValid: 'Properly attached',
      probeOpen: 'Open / disconnected',
      probeReversed: 'Reversed polarity',
      probeShorted: 'Short circuit',
      tabs: {
        instruments: 'Instruments',
        graphs: 'Live Graphs',
        measurements: 'Measurements',
        theory: 'Theory',
        procedure: 'Procedure',
        quiz: 'Quiz',
      },
      parameters: 'Circuit Parameters',
      cameraPresets: 'Camera',
      selectedPart: 'Selected Component',
      noPartSelected: 'Click any 3D component body on the breadboard to inspect it.',
      wireHint: 'Click a terminal pin, then another pin to connect a jumper wire. Click an existing wire to remove it.',
      wireCreated: 'Jumper wire connected',
      wireRemoved: 'Wire removed',
      wiresCount: 'Wires',
    },
    home: {
      title: 'University-level 3D electronics virtual laboratory',
      subtitle: 'Explore semiconductor diodes, BJT and FET transistors with thermal drift, rectifiers, TRIAC phase control, and electronic oscillators using real physical models, an interactive 3D bench, and live test instruments.',
      primaryCta: 'Launch 3D Workbench',
      secondaryCta: 'Browse Theory & Formulas',
      labsHeading: 'Five complete laboratory modules',
      labsDesc: 'Every laboratory includes an interactive 3D breadboard, synchronized schematic, bilingual theory, worked example, live oscilloscope & multimeter, and review quizzes.',
      featuresHeading: 'Engineering capabilities',
      features: [
        {
          title: 'SI-unit physical models',
          desc: 'Shockley diode equation, Ebers–Moll BJT thermal runaway loop, capacitor charge/discharge ODE, TRIAC gate latching, and Barkhausen oscillation criterion.',
        },
        {
          title: 'Interactive 3D workbench',
          desc: 'Solderless breadboard, DO-41/TO-92/TO-220/DIP-8 packages, color-banded resistors, glowing LEDs, and benchtop oscilloscope/DMM displays updated in real time.',
        },
        {
          title: 'Bilingual analysis & reports',
          desc: 'Switch UZ/EN without losing circuit state, compare theory vs simulation error, and export CSV datasets or print-ready HTML/PDF lab reports.',
        },
      ],
    },
    tools: {
      formulaTab: 'Formula Library',
      solverTab: 'Problem Solver',
      formulaSearchPlaceholder: 'Search formulas or quantities (e.g. Shockley, ripple, 555)...',
      solverHint: 'Adjust input parameters to inspect step-by-step derivations with SI units.',
      stepsTitle: 'Step-by-Step Solution',
      resultLabel: 'Final Result',
    },
    reports: {
      title: 'Tasks, Quizzes & Lab Reports',
      tasksTab: 'Progress & Quizzes',
      reportsTab: 'Saved Reports',
      studentName: 'Student Name',
      groupName: 'Group',
      observations: 'Observations',
      conclusions: 'Conclusion',
      savedList: 'Saved Lab Reports',
      noReports: 'No reports saved yet. Record readings in a lab and save your report.',
      completedSteps: 'Completed steps',
      quizScore: 'Quiz score',
    },
    about: {
      title: 'About & Model Documentation',
      subtitle: 'VoltLab 3D provides a safe, interactive environment for university electronics courses covering semiconductor physics and analog circuits.',
      modelsHeading: 'Implemented Mathematical Models',
      limitationsHeading: 'Model Simplifications & Limitations',
      safetyHeading: 'Electrical Safety Policy',
    },
  },
};
