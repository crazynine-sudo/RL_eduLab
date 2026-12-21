import React, { useEffect, useRef, useState } from 'react';
import { Download, FileText, Trash2 } from 'lucide-react';
import {
  LabId,
  LabParameters,
  Language,
  MeasurementRecord,
  SavedLabReport,
} from '../types/lab';
import { LAB_ORDER, LABS_CONTENT } from '../data/labsContent';
import { UI_TEXT } from '../i18n/translations';
import { downloadCsv, downloadHtmlReport } from '../utils/storageAndExport';

interface ReportsTasksPageProps {
  lang: Language;
  activeLabId: LabId;
  params: LabParameters;
  measurements: MeasurementRecord[];
  reports: SavedLabReport[];
  quizScores: Record<string, number>;
  completedSteps: Record<LabId, number[]>;
  onSaveReport: (r: SavedLabReport) => void;
  onDeleteReport: (id: string) => void;
  onClearMeasurements: () => void;
}

export const ReportsTasksPage: React.FC<ReportsTasksPageProps> = ({
  lang,
  activeLabId,
  params,
  measurements,
  reports,
  quizScores,
  completedSteps,
  onSaveReport,
  onDeleteReport,
  onClearMeasurements,
}) => {
  const t = UI_TEXT[lang];
  const [studentName, setStudentName] = useState('');
  const [groupName, setGroupName] = useState('');
  const [observations, setObservations] = useState('');
  const [conclusions, setConclusions] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (statusTimer.current) clearTimeout(statusTimer.current); }, []);

  // A report belongs to one lab, so it only carries that lab's measurements.
  const labMeasurements = measurements.filter((m) => m.labId === activeLabId);

  const handleSave = () => {
    const rep: SavedLabReport = {
      id: `rep_${Date.now()}`,
      createdAt: new Date().toISOString(),
      labId: activeLabId,
      studentName: studentName.trim() || (lang === 'uz' ? 'Talaba' : 'Student'),
      groupName: groupName.trim() || '—',
      observations,
      conclusions,
      parameters: { ...params },
      measurements: [...labMeasurements],
    };
    onSaveReport(rep);
    setStatusMsg(lang === 'uz' ? 'Hisobot brauzer xotirasiga saqlandi.' : 'Lab report saved locally.');
    if (statusTimer.current) clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatusMsg(''), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">{t.reports.title}</h1>
        <div className="flex gap-2">
          <button
            onClick={() => downloadCsv(measurements)}
            disabled={!measurements.length}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            {t.common.exportCsv}
          </button>
          <button
            onClick={onClearMeasurements}
            disabled={!measurements.length}
            className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-40 whitespace-nowrap"
          >
            {t.common.clear}
          </button>
        </div>
      </div>

      {/* Progress matrix across all 5 labs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {LAB_ORDER.map((id) => {
          const totalSteps = LABS_CONTENT[id].procedure.length;
          const doneSteps = completedSteps[id]?.length || 0;
          const score = quizScores[id];
          return (
            <div key={id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
              <div className="text-xs font-mono text-sky-700">Lab {LABS_CONTENT[id].number}</div>
              <div className="text-sm font-semibold text-slate-900">{LABS_CONTENT[id].shortTitle[lang]}</div>
              <div className="text-xs text-slate-600 font-mono tabular-nums">
                {t.reports.completedSteps}: {doneSteps}/{totalSteps}
              </div>
              <div className="text-xs text-slate-600 font-mono tabular-nums">
                {t.reports.quizScore}: {score !== undefined ? `${score}%` : '—'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create & Save Report Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            {lang === 'uz'
              ? `Yangi hisobot (${LABS_CONTENT[activeLabId].shortTitle[lang]})`
              : `Compose Lab Report (${LABS_CONTENT[activeLabId].shortTitle[lang]})`}
          </h2>
          <span className="text-xs font-mono text-slate-500">
            {labMeasurements.length} {lang === 'uz' ? 'ta o‘lchov' : 'recorded rows'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-medium text-slate-700">
            {t.reports.studentName}
            <input
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
            />
          </label>
          <label className="block text-xs font-medium text-slate-700">
            {t.reports.groupName}
            <input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
            />
          </label>
        </div>

        <label className="block text-xs font-medium text-slate-700">
          {t.reports.observations}
          <textarea
            rows={3}
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
          />
        </label>
        <label className="block text-xs font-medium text-slate-700">
          {t.reports.conclusions}
          <textarea
            rows={3}
            value={conclusions}
            onChange={(e) => setConclusions(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium"
          >
            {t.common.saveReport}
          </button>
          {statusMsg && <span className="text-xs font-medium text-emerald-700">{statusMsg}</span>}
        </div>
      </div>

      {/* Saved Reports List */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">{t.reports.savedList}</h2>
        {!reports.length ? (
          <div className="p-6 text-center text-sm text-slate-500 bg-white border border-slate-200 rounded-xl">
            {t.reports.noReports}
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {LABS_CONTENT[r.labId].title[lang]}
                  </div>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">
                    {r.studentName} · {r.groupName} · {new Date(r.createdAt).toLocaleString()} · {r.measurements.length} rows
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => downloadHtmlReport(r, lang, LABS_CONTENT[r.labId].title[lang])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {t.common.exportHtml}
                  </button>
                  <button
                    onClick={() => onDeleteReport(r.id)}
                    className="p-1.5 rounded-lg border border-slate-200 text-red-600 hover:bg-red-50"
                    aria-label={t.common.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
