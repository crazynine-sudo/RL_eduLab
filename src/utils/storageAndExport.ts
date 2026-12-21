import {
  LabId,
  Language,
  MeasurementRecord,
  SavedLabReport,
} from '../types/lab';

const STORAGE_KEYS = {
  LANG: 'rllab_lang',
  MEASUREMENTS: 'rllab_measurements',
  REPORTS: 'rllab_reports',
  QUIZ_SCORES: 'rllab_quiz_scores',
  COMPLETED_STEPS: 'rllab_completed_steps',
};

// Keys used before the app was renamed to RL-Lab; read as a fallback so saved work is not lost.
const LEGACY_KEYS: Record<keyof typeof STORAGE_KEYS, string> = {
  LANG: 'voltlab3d_lang',
  MEASUREMENTS: 'voltlab3d_measurements',
  REPORTS: 'voltlab3d_reports',
  QUIZ_SCORES: 'voltlab3d_quiz_scores',
  COMPLETED_STEPS: 'voltlab3d_completed_steps',
};

function readRaw(key: keyof typeof STORAGE_KEYS): string | null {
  return localStorage.getItem(STORAGE_KEYS[key]) ?? localStorage.getItem(LEGACY_KEYS[key]);
}

function writeRaw(key: keyof typeof STORAGE_KEYS, value: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS[key], value);
  } catch {
    // ignore storage errors (private mode, quota)
  }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function loadLanguage(): Language {
  try {
    return readRaw('LANG') === 'en' ? 'en' : 'uz';
  } catch {
    return 'uz';
  }
}

export function saveLanguage(lang: Language): void {
  writeRaw('LANG', lang);
}

export function loadMeasurements(): MeasurementRecord[] {
  try {
    const raw = readRaw('MEASUREMENTS');
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as MeasurementRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveMeasurements(items: MeasurementRecord[]): void {
  writeRaw('MEASUREMENTS', JSON.stringify(items));
}

export function loadReports(): SavedLabReport[] {
  try {
    const raw = readRaw('REPORTS');
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as SavedLabReport[]) : [];
  } catch {
    return [];
  }
}

export function saveReports(items: SavedLabReport[]): void {
  writeRaw('REPORTS', JSON.stringify(items));
}

export function loadQuizScores(): Record<string, number> {
  try {
    const raw = readRaw('QUIZ_SCORES');
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return isPlainObject(parsed) ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function saveQuizScores(scores: Record<string, number>): void {
  writeRaw('QUIZ_SCORES', JSON.stringify(scores));
}

export function loadCompletedSteps(): Record<LabId, number[]> {
  const result: Record<LabId, number[]> = {
    diodes: [],
    transistors: [],
    rectifiers: [],
    triac: [],
    oscillators: [],
  };
  try {
    const raw = readRaw('COMPLETED_STEPS');
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (isPlainObject(parsed)) {
      // Merge so a partial/older object never leaves a lab undefined.
      (Object.keys(result) as LabId[]).forEach((id) => {
        const v = parsed[id];
        if (Array.isArray(v)) result[id] = v.filter((n): n is number => typeof n === 'number');
      });
    }
  } catch {
    // ignore corrupt storage
  }
  return result;
}

export function saveCompletedSteps(steps: Record<LabId, number[]>): void {
  writeRaw('COMPLETED_STEPS', JSON.stringify(steps));
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Revoking immediately can cancel the download in some browsers (Safari/Firefox).
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function escapeCsvCell(v: string | number): string {
  const s = String(v ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function downloadCsv(records: MeasurementRecord[], filename = 'rl-lab_measurements.csv'): void {
  const headers = [
    'Timestamp',
    'Lab',
    'Variant',
    'Parameters',
    'Metric',
    'Theoretical',
    'Simulated',
    'Instrument',
    'Unit',
    'Error (%)',
    'Note',
  ];
  const rows = records.map((r) =>
    [
      r.timestamp,
      r.labId,
      r.variant,
      r.parameterSummary,
      r.theoreticalLabel,
      r.theoreticalValue,
      r.simulatedValue,
      r.instrumentValue,
      r.unit,
      r.errorPercent.toFixed(2),
      r.note,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\r\n');
  // BOM so Excel opens UTF-8 (Uzbek letters, Ω, µ) correctly.
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadHtmlReport(report: SavedLabReport, lang: Language, labTitle: string): void {
  const rows = report.measurements
    .map(
      (m, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${escapeHtml(m.theoreticalLabel)}</td>
        <td>${escapeHtml(m.parameterSummary)}</td>
        <td style="text-align:right;font-family:monospace">${m.theoreticalValue.toFixed(3)} ${escapeHtml(m.unit)}</td>
        <td style="text-align:right;font-family:monospace">${m.simulatedValue.toFixed(3)} ${escapeHtml(m.unit)}</td>
        <td style="text-align:right;font-family:monospace">${m.errorPercent.toFixed(2)}%</td>
        <td>${escapeHtml(m.note)}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<title>RL-Lab — ${escapeHtml(labTitle)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color:#0f172a; max-width:900px; margin:40px auto; padding:0 24px; line-height:1.55; }
  h1 { font-size:24px; margin-bottom:4px; }
  .meta { color:#475569; font-size:13px; border-bottom:1px solid #cbd5e1; padding-bottom:14px; margin-bottom:24px; }
  h2 { font-size:16px; margin-top:24px; border-bottom:1px solid #e2e8f0; padding-bottom:6px; }
  table { width:100%; border-collapse:collapse; margin-top:12px; font-size:13px; }
  th, td { border:1px solid #cbd5e1; padding:8px 10px; text-align:left; }
  th { background:#f1f5f9; font-weight:600; }
  .box { background:#f8fafc; border:1px solid #e2e8f0; padding:12px 16px; border-radius:6px; white-space:pre-wrap; }
  .print-btn { margin-bottom:20px; padding:8px 16px; background:#0284c7; color:#fff; border:none; border-radius:6px; cursor:pointer; font-weight:600; }
  @media print { .print-btn { display:none; } }
</style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">${lang === 'uz' ? 'Chop etish / PDF saqlash' : 'Print / Save as PDF'}</button>
  <h1>RL-Lab — ${escapeHtml(labTitle)}</h1>
  <div class="meta">
    ${lang === 'uz' ? 'Talaba' : 'Student'}: <strong>${escapeHtml(report.studentName || '—')}</strong> &middot;
    ${lang === 'uz' ? 'Guruh' : 'Group'}: <strong>${escapeHtml(report.groupName || '—')}</strong> &middot;
    ${lang === 'uz' ? 'Sana' : 'Date'}: ${escapeHtml(new Date(report.createdAt).toLocaleString())}
  </div>
  <h2>${lang === 'uz' ? '1. O‘lchov natijalari jadvali' : '1. Measurement Data Table'}</h2>
  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>${lang === 'uz' ? 'Kattalik' : 'Metric'}</th>
        <th>${lang === 'uz' ? 'Parametrlar' : 'Parameters'}</th>
        <th>${lang === 'uz' ? 'Nazariy' : 'Theoretical'}</th>
        <th>${lang === 'uz' ? 'Simulyatsiya' : 'Simulated'}</th>
        <th>${lang === 'uz' ? 'Xatolik' : 'Error'}</th>
        <th>${lang === 'uz' ? 'Izoh' : 'Note'}</th>
      </tr>
    </thead>
    <tbody>${rows || `<tr><td colspan="7">${lang === 'uz' ? 'O‘lchovlar kiritilmagan.' : 'No measurements recorded.'}</td></tr>`}</tbody>
  </table>
  <h2>${lang === 'uz' ? '2. Kuzatuvlar' : '2. Observations'}</h2>
  <div class="box">${escapeHtml(report.observations || '—')}</div>
  <h2>${lang === 'uz' ? '3. Xulosa' : '3. Conclusion'}</h2>
  <div class="box">${escapeHtml(report.conclusions || '—')}</div>
  <p style="font-size:12px;color:#64748b;margin-top:32px;">
    ${lang === 'uz'
      ? 'Eslatma: Barcha tajribalar izolyatsiyalangan past kuchlanish rejimida modellashtirilgan. Natijalar o‘quv simulyatsiyasi va analitik modellarga asoslangan.'
      : 'Note: All experiments are modeled under isolated low-voltage conditions. Results reflect educational simulation and analytical device models.'}
  </p>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  triggerDownload(
    blob,
    `RL-Lab_${report.labId}_${new Date(report.createdAt).toISOString().slice(0, 10)}.html`
  );
}
