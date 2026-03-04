import React, { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { complianceApi, CategorySummary, DicoCategory, DicoRisk, AiResearchResult } from '../api/compliance';

// ─── Badges ──────────────────────────────────────────────────────────────────
function ExpertBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-green-100 text-green-800 border border-green-200">
      ✓ Expertengeprüft
    </span>
  );
}

function AiBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
      🤖 KI-Recherche
    </span>
  );
}

function EffortBadge({ effort }: { effort: 'gering' | 'mittel' | 'hoch' }) {
  const styles = {
    gering: 'bg-green-50 text-green-700 border-green-200',
    mittel: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    hoch: 'bg-red-50 text-red-700 border-red-200',
  };
  const labels = { gering: 'Aufwand: Gering', mittel: 'Aufwand: Mittel', hoch: 'Aufwand: Hoch' };
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium border ${styles[effort]}`}>
      {labels[effort]}
    </span>
  );
}

// ─── Category Grid ────────────────────────────────────────────────────────────
function CategoryGrid({ categories, onSelect }: {
  categories: CategorySummary[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className="text-left bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400 hover:shadow-md transition-all group"
        >
          <div className="text-3xl mb-2">{cat.icon}</div>
          <div className="font-semibold text-gray-900 text-sm group-hover:text-blue-700 leading-snug">{cat.title}</div>
          <div className="text-xs text-gray-500 mt-1 leading-relaxed">{cat.description}</div>
        </button>
      ))}
    </div>
  );
}

// ─── Risk List ────────────────────────────────────────────────────────────────
function RiskList({ category, onSelect, onBack }: {
  category: DicoCategory;
  onSelect: (riskId: string) => void;
  onBack: () => void;
}) {
  return (
    <div>
      <button onClick={onBack} className="mb-4 text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
        ← Zurück zur Übersicht
      </button>
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">{category.icon}</span>
        <div>
          <h2 className="text-lg font-bold text-gray-900">{category.title}</h2>
          <p className="text-sm text-gray-500">{category.description}</p>
        </div>
      </div>
      <div className="space-y-3">
        {category.risks.map((risk) => (
          <button
            key={risk.id}
            onClick={() => onSelect(risk.id)}
            className="w-full text-left bg-white border border-gray-200 rounded-xl p-4 hover:border-blue-400 hover:shadow-sm transition-all group"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold text-gray-900 text-sm group-hover:text-blue-700">{risk.title}</div>
                <div className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-2">{risk.description}</div>
              </div>
              <div className="flex-shrink-0 flex flex-col gap-1 items-end">
                <ExpertBadge />
                <span className="text-xs text-gray-400">{risk.mitigations.length} Maßnahmen</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Risk Detail ──────────────────────────────────────────────────────────────
function RiskDetail({ risk, categoryTitle, categoryIcon, onBack }: {
  risk: DicoRisk;
  categoryTitle: string;
  categoryIcon: string;
  onBack: () => void;
}) {
  const [researching, setResearching] = useState(false);
  const [researchResult, setResearchResult] = useState<AiResearchResult | null>(null);
  const [researchError, setResearchError] = useState<string | null>(null);

  const handleResearch = async () => {
    setResearching(true);
    setResearchError(null);
    try {
      const { result } = await complianceApi.runResearch(
        risk.title,
        `Kategorie: ${categoryTitle}. Risiko: ${risk.description}`
      );
      setResearchResult(result);
    } catch {
      setResearchError('KI-Recherche fehlgeschlagen. Bitte versuchen Sie es erneut.');
    } finally {
      setResearching(false);
    }
  };

  return (
    <div className="space-y-5">
      <button onClick={onBack} className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
        ← Zurück zu {categoryIcon} {categoryTitle}
      </button>

      {/* Risk Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h2 className="text-lg font-bold text-gray-900">{risk.title}</h2>
          <ExpertBadge />
        </div>
        <p className="text-sm text-gray-700 leading-relaxed">{risk.description}</p>

        {/* Regulations */}
        <div className="mt-4 flex flex-wrap gap-2">
          {risk.regulations.map((reg) => (
            <span key={reg} className="inline-block bg-blue-50 text-blue-700 border border-blue-200 rounded-md px-2 py-0.5 text-[11px] font-medium">
              {reg}
            </span>
          ))}
        </div>
      </div>

      {/* Mitigations */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="font-semibold text-gray-800 text-sm">Expertengeprüfte Maßnahmen</h3>
          <ExpertBadge />
        </div>
        <div className="space-y-3">
          {risk.mitigations.map((m, i) => (
            <div key={m.id} className="bg-white border border-green-100 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <span className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  <span className="font-semibold text-gray-900 text-sm">{m.title}</span>
                </div>
                <EffortBadge effort={m.effort} />
              </div>
              <p className="text-xs text-gray-600 leading-relaxed ml-8">{m.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Research Section */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <AiBadge />
              <span className="font-semibold text-gray-800 text-sm">KI-Recherche: Best Practices</span>
            </div>
            <p className="text-xs text-gray-500">
              Automatische Recherche nach aktuellen Best Practices und Praxisbeispielen vergleichbarer Unternehmen.
              Nicht expertengeprüft – zur Orientierung.
            </p>
          </div>
          {!researchResult && (
            <button
              onClick={handleResearch}
              disabled={researching}
              className="flex-shrink-0 px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              {researching ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Recherchiert…
                </>
              ) : '🔍 Recherche starten'}
            </button>
          )}
        </div>

        {researchError && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{researchError}</p>
        )}

        {researchResult && (
          <div className="space-y-3">
            <div className="bg-white border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{researchResult.summary}</p>
              {researchResult.sources.length > 0 && (
                <div className="mt-3 pt-3 border-t border-amber-100">
                  <p className="text-[10px] text-gray-400 font-medium mb-1">Quellen:</p>
                  {researchResult.sources.map((s, i) => (
                    <a key={i} href={s} target="_blank" rel="noopener noreferrer"
                      className="block text-[11px] text-blue-500 hover:underline truncate">{s}</a>
                  ))}
                </div>
              )}
            </div>
            <div className="bg-amber-100 rounded-lg px-3 py-2">
              <p className="text-[11px] text-amber-800">⚠️ {researchResult.disclaimer}</p>
            </div>
            <button
              onClick={() => { setResearchResult(null); setResearchError(null); }}
              className="text-xs text-amber-600 hover:text-amber-800"
            >
              Neue Recherche starten
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
type View =
  | { type: 'home' }
  | { type: 'category'; categoryId: string }
  | { type: 'risk'; categoryId: string; riskId: string };

export function ComplianceAgent() {
  const [view, setView] = useState<View>({ type: 'home' });
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [categoryCache, setCategoryCache] = useState<Record<string, DicoCategory>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    complianceApi.getCategories()
      .then(({ categories: cats }) => setCategories(cats))
      .catch(() => setError('Kategorien konnten nicht geladen werden.'))
      .finally(() => setLoading(false));
  }, []);

  const loadCategory = async (id: string) => {
    if (categoryCache[id]) {
      setView({ type: 'category', categoryId: id });
      return;
    }
    try {
      const { category } = await complianceApi.getCategory(id);
      setCategoryCache((prev) => ({ ...prev, [id]: category }));
      setView({ type: 'category', categoryId: id });
    } catch {
      setError('Kategorie konnte nicht geladen werden.');
    }
  };

  const currentCategory = view.type !== 'home' ? categoryCache[view.categoryId] : undefined;
  const currentRisk = view.type === 'risk' && currentCategory
    ? currentCategory.risks.find((r) => r.id === view.riskId)
    : undefined;

  // Breadcrumb
  const breadcrumb = () => {
    if (view.type === 'home') return null;
    const cat = categoryCache[view.categoryId];
    if (!cat) return null;
    return (
      <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
        <button onClick={() => setView({ type: 'home' })} className="hover:text-blue-600">Übersicht</button>
        <span>/</span>
        <button onClick={() => setView({ type: 'category', categoryId: view.categoryId })} className="hover:text-blue-600">
          {cat.title}
        </button>
        {view.type === 'risk' && currentRisk && (
          <>
            <span>/</span>
            <span className="text-gray-600 truncate max-w-[200px]">{currentRisk.title}</span>
          </>
        )}
      </div>
    );
  };

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        {breadcrumb()}
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Compliance-Agent</h1>
            <p className="text-gray-500 text-sm mt-0.5">
              {view.type === 'home'
                ? 'Womit kann ich dir heute helfen? Wähle ein Compliance-Thema.'
                : view.type === 'category' && currentCategory
                  ? `${currentCategory.icon} ${currentCategory.title} – Wähle ein Risiko`
                  : view.type === 'risk' && currentRisk
                    ? currentRisk.title
                    : ''}
            </p>
          </div>
          <div className="flex-shrink-0 flex items-center gap-2">
            <span className="px-2 py-1 bg-green-50 border border-green-200 rounded-lg text-[11px] text-green-700 font-medium">
              ✓ DICO-Katalog basiert
            </span>
            <span className="px-2 py-1 bg-blue-50 border border-blue-200 rounded-lg text-[11px] text-blue-700 font-medium">
              Expertengeprüft
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">{error}</div>
      ) : view.type === 'home' ? (
        <CategoryGrid categories={categories} onSelect={loadCategory} />
      ) : view.type === 'category' && currentCategory ? (
        <RiskList
          category={currentCategory}
          onSelect={(riskId) => setView({ type: 'risk', categoryId: view.categoryId, riskId })}
          onBack={() => setView({ type: 'home' })}
        />
      ) : view.type === 'risk' && currentCategory && currentRisk ? (
        <RiskDetail
          risk={currentRisk}
          categoryTitle={currentCategory.title}
          categoryIcon={currentCategory.icon}
          onBack={() => setView({ type: 'category', categoryId: view.categoryId })}
        />
      ) : null}

      {/* Info Footer */}
      {view.type === 'home' && !loading && (
        <div className="mt-8 bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-start gap-3">
          <span className="text-xl flex-shrink-0">💡</span>
          <div className="text-xs text-gray-600 leading-relaxed">
            <strong>Wie funktioniert der Compliance-Agent?</strong><br />
            Alle Risiken und Maßnahmen basieren auf dem <strong>DICO-Katalog</strong> und weiteren von Experten
            ausgewählten Compliance-Dokumenten (EU AI Act, DSGVO, ISO-Standards).
            Zusätzlich können Sie für jedes Risiko eine <span className="text-amber-700 font-medium">KI-gestützte Recherche</span> starten,
            die aktuelle Best Practices und Praxisbeispiele aus vergleichbaren Unternehmen zeigt –
            klar als KI-generiert und nicht expertengeprüft gekennzeichnet.
          </div>
        </div>
      )}
    </Layout>
  );
}
