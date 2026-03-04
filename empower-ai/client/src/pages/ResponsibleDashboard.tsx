import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Layout } from '../components/Layout';
import { ToastContainer } from '../components/Toast';
import { dashboardApi } from '../api/dashboard';
import { analysisApi } from '../api/analysis';
import { filesApi } from '../api/files';
import { Tool, AnalysisResult, AnalysisProgress, UploadedFile } from '../types';
import { useToast } from '../hooks/useToast';

// ─── Weighted Average ────────────────────────────────────────────────────────
function calcWeightedAvg(tool: Tool): number | null {
  const vals = [tool.scale1, tool.scale2, tool.scale3, tool.scale4, tool.scale5].filter(
    (v): v is number => v !== null
  );
  if (vals.length === 0) return null;
  const sumSq = vals.reduce((acc, v) => acc + v * v, 0);
  const sum = vals.reduce((acc, v) => acc + v, 0);
  return sum === 0 ? null : sumSq / sum;
}

function allScalesFilled(tool: Tool): boolean {
  return tool.scale1 !== null && tool.scale2 !== null && tool.scale3 !== null &&
    tool.scale4 !== null && tool.scale5 !== null;
}

// ─── Risk Badge ──────────────────────────────────────────────────────────────
function WeightedAvgBadge({ avg }: { avg: number | null }) {
  if (avg === null) return <span className="text-gray-300 text-xs">—</span>;
  const color =
    avg <= 2.0 ? 'bg-green-100 text-green-800 border-green-200'
    : avg <= 3.5 ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
    : 'bg-red-100 text-red-800 border-red-200';
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold border ${color}`}>
      {avg.toFixed(2)}
    </span>
  );
}

function RiskBadge({ level }: { level?: string | null }) {
  if (!level) return <span className="text-gray-400 text-xs">—</span>;
  const color =
    level === 'gering' ? 'bg-green-100 text-green-800'
    : level === 'mittel' ? 'bg-yellow-100 text-yellow-800'
    : 'bg-red-100 text-red-800';
  return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>{level}</span>;
}

function EuAiActBadge({ classification }: { classification?: string | null }) {
  if (!classification) return <span className="text-gray-400 text-xs">—</span>;
  const styles: Record<string, string> = {
    'VERBOTEN':            'bg-red-200 text-red-900 border-red-300',
    'HOCHRISIKO':          'bg-red-100 text-red-800 border-red-200',
    'ERHÖHT':              'bg-orange-100 text-orange-800 border-orange-200',
    'BEGRENZT':            'bg-yellow-100 text-yellow-800 border-yellow-200',
    'MINIMAL':             'bg-green-100 text-green-800 border-green-200',
    'NICHT_EINSCHÄTZBAR':  'bg-gray-100 text-gray-500 border-gray-200',
  };
  const labels: Record<string, string> = {
    'VERBOTEN':            'Verboten',
    'HOCHRISIKO':          'Hochrisiko',
    'ERHÖHT':              'Erhöhtes Risiko',
    'BEGRENZT':            'Begrenztes Risiko',
    'MINIMAL':             'Minimales Risiko',
    'NICHT_EINSCHÄTZBAR':  'Nicht einschätzbar',
  };
  const cls = styles[classification] || 'bg-gray-100 text-gray-500 border-gray-200';
  const label = labels[classification] || classification;
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}>
      {label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const color =
    status === 'UMGESETZT' ? 'bg-green-100 text-green-800'
    : status === 'IN_BEARBEITUNG' ? 'bg-yellow-100 text-yellow-800'
    : 'bg-gray-100 text-gray-600';
  const label =
    status === 'UMGESETZT' ? 'Umgesetzt'
    : status === 'IN_BEARBEITUNG' ? 'In Bearbeitung'
    : 'Offen';
  return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>{label}</span>;
}


// ─── Scale Dropdown ──────────────────────────────────────────────────────────
function ScaleSelect({ value, onChange }: { value: number | null; onChange: (v: number | null) => void }) {
  return (
    <select
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
      className={`w-16 text-xs border rounded px-1 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400 border-gray-300 ${value === null ? 'text-gray-400' : 'text-gray-800'}`}
    >
      <option value="">—</option>
      <option value="1">1</option>
      <option value="2">2</option>
      <option value="3">3</option>
      <option value="4">4</option>
      <option value="5">5</option>
    </select>
  );
}

// ─── Editable Text ───────────────────────────────────────────────────────────
function EditableText({ value, onSave, placeholder }: { value: string; onSave: (v: string) => void; placeholder?: string }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const commit = () => {
    setEditing(false);
    if (draft !== value) onSave(draft);
  };

  if (editing) {
    return (
      <textarea
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Escape') { setDraft(value); setEditing(false); } }}
        className="w-full text-xs border border-blue-400 rounded px-1 py-0.5 resize-none focus:outline-none"
        rows={2}
      />
    );
  }

  return (
    <div
      onClick={() => { setDraft(value); setEditing(true); }}
      className="text-xs text-gray-700 cursor-pointer hover:bg-blue-50 rounded px-1 py-0.5 min-h-[1.5rem] whitespace-pre-wrap"
      title="Klicken zum Bearbeiten"
    >
      {value || <span className="text-gray-400 italic">{placeholder || 'Klicken zum Bearbeiten…'}</span>}
    </div>
  );
}

// ─── File Upload Cell ─────────────────────────────────────────────────────────
function FileUploadCell({ toolId, files, onAdd, onRemove }: {
  toolId: string;
  files: UploadedFile[];
  onAdd: (toolId: string, newFiles: FileList) => void;
  onRemove: (fileId: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-1.5 min-w-[160px]">
      {files.length > 0 && (
        <div className="space-y-1">
          {files.map((file) => (
            <div key={file.id} className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-md px-2 py-1 group">
              <span className="text-blue-400 flex-shrink-0 text-xs">📄</span>
              <span className="text-[11px] text-gray-700 truncate flex-1" title={file.originalName}>{file.originalName}</span>
              <button
                onClick={() => onRemove(file.id)}
                className="flex-shrink-0 text-gray-300 hover:text-red-500 transition-colors text-xs leading-none"
                title="Dokument entfernen"
              >✕</button>
            </div>
          ))}
        </div>
      )}
      {files.length < 5 && (
        <>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => { if (e.target.files) onAdd(toolId, e.target.files); e.target.value = ''; }}
            accept=".pdf,.doc,.docx,.txt,.xlsx,.xls,.png,.jpg,.jpeg"
          />
          <button
            onClick={() => inputRef.current?.click()}
            className="w-full text-[11px] text-blue-500 hover:text-blue-700 border border-dashed border-blue-300 hover:border-blue-500 hover:bg-blue-50 rounded-md px-2 py-1.5 text-center transition-colors"
          >
            + Dokument hinzufügen {files.length > 0 && `(${files.length}/5)`}
          </button>
        </>
      )}
      {files.length === 5 && (
        <p className="text-[10px] text-gray-400 text-center">Max. 5 Dokumente erreicht</p>
      )}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export function ResponsibleDashboard() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [toolFiles, setToolFiles] = useState<Record<string, UploadedFile[]>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [phase, setPhase] = useState<'tools' | 'results'>('tools');
  const [progress, setProgress] = useState<AnalysisProgress>({ status: 'idle', currentTool: 0, totalTools: 0 });
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { toasts, addToast, removeToast } = useToast();

  const handleFileAdd = async (toolId: string, newFiles: FileList) => {
    try {
      const { files: uploaded } = await filesApi.uploadFiles(toolId, newFiles);
      setToolFiles(prev => ({
        ...prev,
        [toolId]: [...(prev[toolId] || []), ...uploaded],
      }));
    } catch {
      addToast('Fehler beim Hochladen der Datei', 'error');
    }
  };

  const handleFileRemove = async (fileId: string) => {
    try {
      await filesApi.deleteFile(fileId);
      setToolFiles(prev => {
        const updated: Record<string, UploadedFile[]> = {};
        for (const [tid, files] of Object.entries(prev)) {
          updated[tid] = files.filter(f => f.id !== fileId);
        }
        return updated;
      });
    } catch {
      addToast('Fehler beim Löschen der Datei', 'error');
    }
  };

  const loadTools = useCallback(async () => {
    try {
      const { tools: loaded } = await dashboardApi.getTools();
      setTools(loaded);
      const fileMap: Record<string, UploadedFile[]> = {};
      for (const t of loaded) fileMap[t.id] = t.uploadedFiles || [];
      setToolFiles(fileMap);
      if (loaded.some((t) => t.analysisResult)) setPhase('results');
    } catch {
      addToast('Fehler beim Laden der Daten', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { loadTools(); }, [loadTools]);

  const startPolling = useCallback(() => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        const { progress: p } = await analysisApi.getStatus();
        setProgress(p);
        if (p.status === 'complete') {
          clearInterval(pollRef.current!);
          pollRef.current = null;
          await loadTools();
          setPhase('results');
          addToast('Analyse erfolgreich abgeschlossen!');
        } else if (p.status === 'error') {
          clearInterval(pollRef.current!);
          pollRef.current = null;
          addToast(p.error || 'Fehler bei der Analyse', 'error');
        }
      } catch { /* ignore */ }
    }, 1500);
  }, [loadTools, addToast]);

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); }, []);

  const updateTool = (id: string, patch: Partial<Tool>) =>
    setTools((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const handleAddRow = async () => {
    try {
      const { tool } = await dashboardApi.addTool({ productName: 'Neues Tool' });
      setTools((prev) => [...prev, tool]);
    } catch {
      addToast('Fehler beim Hinzufügen', 'error');
    }
  };

  const handleDeleteRow = async (id: string) => {
    if (!confirm('Dieses Tool wirklich löschen?')) return;
    try {
      await dashboardApi.deleteTool(id);
      setTools((prev) => prev.filter((t) => t.id !== id));
      addToast('Tool gelöscht');
    } catch {
      addToast('Fehler beim Löschen', 'error');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await dashboardApi.saveTools(tools);
      addToast('Gespeichert');
    } catch {
      addToast('Fehler beim Speichern', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStartAnalysis = async () => {
    const incomplete = tools.filter((t) => !allScalesFilled(t));
    if (incomplete.length > 0) {
      addToast(`${incomplete.length} Tool(s) haben nicht alle Skalen ausgefüllt`, 'error');
      return;
    }
    setSaving(true);
    try {
      await dashboardApi.saveTools(tools);
    } finally {
      setSaving(false);
    }
    try {
      await analysisApi.start();
      setProgress({ status: 'running', currentTool: 0, totalTools: tools.length });
      startPolling();
      addToast('KI-Analyse wurde gestartet…', 'info');
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { error?: string } } }).response?.data?.error : null;
      addToast(msg || 'Fehler beim Starten der Analyse', 'error');
    }
  };

  const handleResultUpdate = async (resultId: string, toolId: string, patch: Partial<AnalysisResult>) => {
    try {
      const { result } = await dashboardApi.updateResult(resultId, patch);
      setTools((prev) => prev.map((t) => (t.id === toolId ? { ...t, analysisResult: result } : t)));
    } catch {
      addToast('Fehler beim Speichern', 'error');
    }
  };

  const allFilled = tools.length > 0 && tools.every(allScalesFilled);
  const isAnalyzing = progress.status === 'running';

  return (
    <Layout>
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Header */}
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">KI-Tool Risikobewertung</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {phase === 'tools' ? 'Schritt 1: Tools erfassen und Skalen bewerten' : 'Schritt 2: Analyseergebnisse überprüfen und bearbeiten'}
          </p>
        </div>
        {phase === 'results' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPhase('tools')}
              className="px-3 py-1.5 text-sm border border-gray-300 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
            >
              ← Zur Toolübersicht
            </button>
            <a href="/api/export?format=xlsx" className="px-4 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors">
              ↓ Excel-Export
            </a>
          </div>
        )}
      </div>

      {/* Analysis Progress Bar */}
      {isAnalyzing && (
        <div className="mb-5 bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-4">
          <div className="w-6 h-6 border-[3px] border-blue-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
          <div className="flex-1">
            <p className="font-medium text-blue-900 text-sm">
              Analyse läuft: Tool {progress.currentTool} von {progress.totalTools}
              {progress.currentToolName && ` – ${progress.currentToolName}`}
            </p>
            <div className="mt-2 bg-blue-200 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-700"
                style={{ width: `${progress.totalTools > 0 ? (progress.currentTool / progress.totalTools) * 100 : 5}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* ═══ PHASE 1: Tool Input Table ═══════════════════════════════════ */}
          {phase === 'tools' && (
            <div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#1e2d4a] text-white text-left">
                        <th className="px-3 py-3 text-xs font-medium w-8">#</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[160px]">Produktname</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[200px]">Produkt-URL</th>
                        <th className="px-3 py-3 text-xs font-medium w-24">Version</th>
                        <th className="px-2 py-3 text-xs font-medium min-w-[180px]">
                          <div className="opacity-70 font-normal text-[10px] leading-tight">Fügen Sie Dokumente hinzu, die Informationen über die verwendeten Daten und Datenverarbeitung geben (bspw. Datenschutzerklärung, Auftragsdatenverarbeitungsvereinbarung etc.)</div>
                        </th>
                        <th className="px-2 py-3 text-xs font-medium min-w-[200px]">
                          <div className="opacity-70 font-normal text-[10px] leading-tight">Fügen Sie hier alternativ oder zusätzlich zu den Dokumenten den Link zu der Datenschutzerklärung des Produktes ein</div>
                        </th>
                        <th className="px-2 py-3 text-center text-xs font-medium min-w-[160px]">
                          <div>S1</div>
                          <div className="opacity-70 font-normal text-[10px] text-left leading-tight mt-0.5">Das IT-Tool trifft oder beeinflusst Entscheidungen über Menschen (z. B. Einstellung, Bewertung oder Zugang zu Leistungen), die erhebliche Auswirkungen auf diese Personen haben können.</div>
                        </th>
                        <th className="px-2 py-3 text-center text-xs font-medium min-w-[160px]">
                          <div>S2</div>
                          <div className="opacity-70 font-normal text-[10px] text-left leading-tight mt-0.5">Die Entscheidungen oder Empfehlungen des IT-Tools sind für uns schwer nachvollziehbar oder erklärbar.</div>
                        </th>
                        <th className="px-2 py-3 text-center text-xs font-medium min-w-[160px]">
                          <div>S3</div>
                          <div className="opacity-70 font-normal text-[10px] text-left leading-tight mt-0.5">Fehler oder falsche Entscheidungen des IT-Tools könnten die Sicherheit von Personen gefährden oder wichtige Geschäftsprozesse erheblich beeinträchtigen.</div>
                        </th>
                        <th className="px-2 py-3 text-center text-xs font-medium min-w-[160px]">
                          <div>S4</div>
                          <div className="opacity-70 font-normal text-[10px] text-left leading-tight mt-0.5">Das IT-Tool verarbeitet oder analysiert sensible personenbezogene Daten (z. B. biometrische Daten, Verhalten, Leistung oder persönliche Merkmale von Personen).</div>
                        </th>
                        <th className="px-2 py-3 text-center text-xs font-medium min-w-[160px]">
                          <div>S5</div>
                          <div className="opacity-70 font-normal text-[10px] text-left leading-tight mt-0.5">Der Einsatz des IT-Tools kann rechtliche, regulatorische oder Compliance-Risiken für das Unternehmen verursachen.</div>
                        </th>
                        <th className="px-2 py-3 text-center text-xs font-medium w-20">Gew. Ø</th>
                        <th className="w-8"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {tools.length === 0 ? (
                        <tr>
                          <td colSpan={13} className="py-12 text-center text-gray-400">
                            Noch keine Tools erfasst. Klicken Sie auf „Zeile hinzufügen".
                          </td>
                        </tr>
                      ) : tools.map((tool, idx) => {
                        const avg = calcWeightedAvg(tool);
                        return (
                          <tr key={tool.id} className={`border-t border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'} hover:bg-blue-50/20 transition-colors`}>
                            <td className="px-3 py-2.5 text-gray-400 text-xs">{idx + 1}</td>
                            <td className="px-3 py-2.5">
                              <input
                                type="text"
                                value={tool.productName}
                                onChange={(e) => updateTool(tool.id, { productName: e.target.value })}
                                className="w-full text-xs bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 border border-transparent hover:border-gray-200"
                                placeholder="Produktname"
                              />
                            </td>
                            <td className="px-3 py-2.5">
                              <input
                                type="text"
                                value={tool.productUrl}
                                onChange={(e) => updateTool(tool.id, { productUrl: e.target.value })}
                                className="w-full text-xs bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 border border-transparent hover:border-gray-200 text-blue-600"
                                placeholder="https://..."
                              />
                            </td>
                            <td className="px-3 py-2.5">
                              <input
                                type="text"
                                value={tool.version}
                                onChange={(e) => updateTool(tool.id, { version: e.target.value })}
                                className="w-full text-xs bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 border border-transparent hover:border-gray-200"
                                placeholder="z.B. 2.0"
                              />
                            </td>
                            <td className="px-2 py-2.5 align-top">
                              <FileUploadCell
                                toolId={tool.id}
                                files={toolFiles[tool.id] || []}
                                onAdd={handleFileAdd}
                                onRemove={(fileId) => handleFileRemove(fileId)}
                              />
                            </td>
                            <td className="px-3 py-2.5 align-top">
                              <input
                                type="text"
                                value={tool.privacyUrl}
                                onChange={(e) => updateTool(tool.id, { privacyUrl: e.target.value })}
                                className="w-full text-xs bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-400 rounded px-1 py-0.5 border border-transparent hover:border-gray-200 text-blue-600"
                                placeholder="https://..."
                              />
                            </td>
                            {(['scale1', 'scale2', 'scale3', 'scale4', 'scale5'] as const).map((key) => (
                              <td key={key} className="px-2 py-2.5 text-center">
                                <ScaleSelect
                                  value={tool[key]}
                                  onChange={(v) => updateTool(tool.id, { [key]: v })}
                                />
                              </td>
                            ))}
                            <td className="px-2 py-2.5 text-center">
                              <WeightedAvgBadge avg={avg} />
                            </td>
                            <td className="px-2 py-2.5 text-center">
                              <button
                                onClick={() => handleDeleteRow(tool.id)}
                                className="text-gray-300 hover:text-red-500 transition-colors text-sm leading-none"
                                title="Tool löschen"
                              >✕</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <p className="mt-2 text-xs text-gray-400">
                Skala: 1 = Trifft überhaupt nicht zu &nbsp;|&nbsp; 2 = Trifft kaum zu &nbsp;|&nbsp;
                3 = Unklar &nbsp;|&nbsp; 4 = Trifft eher zu &nbsp;|&nbsp; 5 = Trifft stark zu
              </p>

              <div className="mt-4 flex items-center gap-3 flex-wrap">
                <button
                  onClick={handleAddRow}
                  className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm rounded-lg transition-colors"
                >
                  + Zeile hinzufügen
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 border border-blue-500 text-blue-600 hover:bg-blue-50 text-sm rounded-lg transition-colors disabled:opacity-60"
                >
                  {saving ? 'Speichert…' : 'Speichern'}
                </button>
                <div className="flex-1" />
                {tools.some((t) => t.analysisResult) && (
                  <button
                    onClick={() => setPhase('results')}
                    className="px-4 py-2 border border-purple-400 text-purple-700 hover:bg-purple-50 text-sm rounded-lg transition-colors"
                  >
                    Analyseergebnisse ansehen →
                  </button>
                )}
                <button
                  onClick={handleStartAnalysis}
                  disabled={!allFilled || isAnalyzing || saving}
                  title={!allFilled ? 'Alle Skalen müssen ausgefüllt sein' : ''}
                  className="px-6 py-2 bg-[#2563eb] hover:bg-blue-700 text-white font-semibold text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Analyse läuft…
                    </>
                  ) : 'JETZT ANALYSIEREN'}
                </button>
              </div>
              {tools.length > 0 && !allFilled && (
                <p className="mt-2 text-xs text-amber-600">
                  ⚠ Bitte alle Skalen für alle Tools ausfüllen, bevor die Analyse gestartet werden kann.
                </p>
              )}
            </div>
          )}

          {/* ═══ PHASE 2: Analysis Results ═══════════════════════════════════ */}
          {phase === 'results' && (
            <div>
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#1e2d4a] text-white text-left">
                        <th className="px-3 py-3 text-xs font-medium w-8">#</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[150px]">Produktname</th>
                        <th className="px-3 py-3 text-xs font-medium w-20">Version</th>
                        <th className="px-2 py-3 text-center text-xs font-medium w-10">S1</th>
                        <th className="px-2 py-3 text-center text-xs font-medium w-10">S2</th>
                        <th className="px-2 py-3 text-center text-xs font-medium w-10">S3</th>
                        <th className="px-2 py-3 text-center text-xs font-medium w-10">S4</th>
                        <th className="px-2 py-3 text-center text-xs font-medium w-10">S5</th>
                        <th className="px-2 py-3 text-center text-xs font-medium w-20">Gew. Ø</th>
                        <th className="px-3 py-3 text-xs font-medium w-28">Analyse-ID</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[200px]">Produktbeschreibung</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[220px]">KI-Risikobewertung</th>
                        <th className="px-3 py-3 text-center text-xs font-medium w-28">Risikoeinstufung</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[200px]">EU AI Act</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[200px]">Maßnahme 1</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[200px]">Maßnahme 2</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[200px]">Maßnahme 3</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[200px]">Maßnahme 4</th>
                        <th className="px-3 py-3 text-center text-xs font-medium w-32">Gesamtstatus</th>
                        <th className="px-3 py-3 text-xs font-medium min-w-[150px]">Ansprechpartner</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tools.map((tool, idx) => {
                        const r = tool.analysisResult;
                        const avg = calcWeightedAvg(tool);
                        return (
                          <tr key={tool.id} className={`border-t border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'} hover:bg-blue-50/20`}>
                            <td className="px-3 py-3 text-gray-400 text-xs align-top">{idx + 1}</td>
                            <td className="px-3 py-3 align-top">
                              <div className="font-medium text-gray-900 text-xs">{tool.productName}</div>
                              {tool.productUrl && (
                                <a href={tool.productUrl} target="_blank" rel="noopener noreferrer"
                                  className="text-blue-500 text-[11px] hover:underline truncate block max-w-[140px]">
                                  {tool.productUrl.replace(/^https?:\/\//, '').slice(0, 28)}
                                </a>
                              )}
                            </td>
                            <td className="px-3 py-3 text-xs text-gray-600 align-top">{tool.version || '—'}</td>
                            {[tool.scale1, tool.scale2, tool.scale3, tool.scale4, tool.scale5].map((s, i) => (
                              <td key={i} className="px-2 py-3 text-center text-xs font-medium text-gray-700 align-top">{s ?? '—'}</td>
                            ))}
                            <td className="px-2 py-3 text-center align-top"><WeightedAvgBadge avg={avg} /></td>
                            <td className="px-3 py-3 align-top">
                              <span className="text-[11px] font-mono text-gray-500">{r?.analysisId || '—'}</span>
                            </td>
                            <td className="px-3 py-3 align-top">
                              {r ? (
                                <p className="text-xs text-gray-600 leading-relaxed">{r.productDescription || '—'}</p>
                              ) : (
                                <span className="text-gray-300 text-xs italic">—</span>
                              )}
                            </td>
                            <td className="px-3 py-3 align-top">
                              {r ? (
                                <p className="text-xs text-gray-700 leading-relaxed">{r.aiSummary}</p>
                              ) : (
                                <span className="text-gray-300 text-xs italic">Analyse ausstehend</span>
                              )}
                            </td>
                            <td className="px-3 py-3 text-center align-top">
                              {r ? (
                                <div className="space-y-1.5">
                                  <RiskBadge level={r.riskLevel} />
                                  <select
                                    value={r.riskLevel || ''}
                                    onChange={(e) => handleResultUpdate(r.id, tool.id, { riskLevel: e.target.value as any })}
                                    className="w-full text-[11px] border border-gray-200 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                  >
                                    <option value="gering">gering</option>
                                    <option value="mittel">mittel</option>
                                    <option value="hoch">hoch</option>
                                  </select>
                                </div>
                              ) : <span className="text-gray-300 text-xs">—</span>}
                            </td>
                            <td className="px-3 py-3 align-top">
                              {r ? (
                                <div className="space-y-1.5">
                                  <EuAiActBadge classification={r.euAiActClassification} />
                                  {r.euAiActReasoning && (
                                    <p className="text-[11px] text-gray-500 leading-relaxed">{r.euAiActReasoning}</p>
                                  )}
                                </div>
                              ) : <span className="text-gray-300 text-xs">—</span>}
                            </td>
                            {(['mitigation1', 'mitigation2', 'mitigation3', 'mitigation4'] as const).map((key) => {
                              const statusKey = `${key}Status` as 'mitigation1Status' | 'mitigation2Status' | 'mitigation3Status' | 'mitigation4Status';
                              return (
                                <td key={key} className="px-3 py-3 align-top">
                                  {r ? (
                                    <div className="space-y-1.5">
                                      <EditableText
                                        value={r[key] || ''}
                                        onSave={(v) => handleResultUpdate(r.id, tool.id, { [key]: v })}
                                        placeholder="Maßnahme hinzufügen…"
                                      />
                                      <select
                                        value={r[statusKey] || 'OFFEN'}
                                        onChange={(e) => {
                                          const newStatus = e.target.value as 'OFFEN' | 'IN_BEARBEITUNG' | 'UMGESETZT';
                                          handleResultUpdate(r.id, tool.id, { [statusKey]: newStatus });
                                        }}
                                        className="w-full text-[10px] border border-gray-200 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                      >
                                        <option value="OFFEN">Offen</option>
                                        <option value="IN_BEARBEITUNG">In Bearbeitung</option>
                                        <option value="UMGESETZT">Umgesetzt</option>
                                      </select>
                                    </div>
                                  ) : <span className="text-gray-300 text-xs">—</span>}
                                </td>
                              );
                            })}
                            <td className="px-3 py-3 text-center align-top">
                              {r ? (
                                <div className="space-y-1.5">
                                  <StatusBadge status={r.status} />
                                  <select
                                    value={r.status}
                                    onChange={(e) => handleResultUpdate(r.id, tool.id, { status: e.target.value as any })}
                                    className="w-full text-xs border border-gray-200 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                  >
                                    <option value="OFFEN">Offen</option>
                                    <option value="IN_BEARBEITUNG">In Bearbeitung</option>
                                    <option value="UMGESETZT">Umgesetzt</option>
                                  </select>
                                </div>
                              ) : <span className="text-gray-300 text-xs">—</span>}
                            </td>
                            <td className="px-3 py-3 align-top">
                              {r ? (
                                <EditableText
                                  value={r.contactPerson || ''}
                                  onSave={(v) => handleResultUpdate(r.id, tool.id, { contactPerson: v })}
                                  placeholder="Name eingeben…"
                                />
                              ) : <span className="text-gray-300 text-xs">—</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 flex-wrap">
                <a href="/api/export?format=xlsx"
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors">
                  ↓ Excel herunterladen (.xlsx)
                </a>
                <a href="/api/export?format=csv"
                  className="px-4 py-2 border border-gray-300 text-gray-600 hover:bg-gray-50 text-sm rounded-lg transition-colors">
                  ↓ CSV herunterladen
                </a>
              </div>
            </div>
          )}
        </>
      )}
    </Layout>
  );
}
